import type { Lesson } from './types';
import { getLesson } from './curriculum';

// AI Tutor — provider abstraction. No API key in the MVP → deterministic
// Demo Tutor, clearly labelled as simulated. A real provider can be dropped
// in behind the same interface later.

export interface TutorContext {
  page: string;
  lessonId?: string;
}
export interface TutorReply { text: string; demo: true | false; }

export interface TutorProvider {
  name: string;
  isDemo: boolean;
  respond(message: string, ctx: TutorContext): Promise<TutorReply>;
}

const GENERIC = `Tôi là Demo Tutor — chưa có AI provider được cấu hình nên tôi trả lời theo quy tắc, không phải model thật.

Câu hỏi hay để tự vấn khi học một khái niệm:
- Dữ liệu đi vào thành phần này là gì, ra là gì?
- Nếu thành phần này gãy, mắt xích nào bị ảnh hưởng tiếp theo?
- Mình có thể giải thích nó bằng sơ đồ không?`;

function lessonHint(lesson: Lesson): string {
  return `Đang ở bài "${lesson.title}".

Mục tiêu của bài:
${lesson.objectives.map(o => `• ${o}`).join('\n')}

Gợi ý tư duy (chưa phải đáp án):
1. Xác định INPUT và OUTPUT của vấn đề trước.
2. Hỏi: thành phần nào chịu trách nhiệm biến input thành output?
3. Thử vẽ lại bằng sơ đồ data flow trên giấy.

Nếu vẫn kẹt, hỏi tôi cụ thể hơn — ví dụ "giải thích lại vòng lặp agent" hoặc "state là gì".`;
}

const RULES: { match: RegExp; reply: (l?: Lesson) => string }[] = [
  {
    match: /vòng lặp|loop|agent loop/i,
    reply: () => `Agent Loop = while-loop có điều kiện thoát:

1. Gửi prompt (task + state + danh sách tool) cho LLM
2. Nếu LLM trả tool_call → executor chạy tool → ghi observation vào state → lặp lại
3. Nếu LLM trả final_answer → return, kết thúc

Insight quan trọng: LLM chỉ RA QUYẾT ĐỊNH, không thực thi. Code của bạn làm phần còn lại. Thử kiểm tra: trong code của bạn, dòng nào là "hỏi LLM", dòng nào là "thực thi"?`,
  },
  {
    match: /state|trạng thái|memory|bộ nhớ/i,
    reply: () => `State = thứ chương trình đang nhớ trong bộ nhớ. LLM là stateless — mỗi call quên sạch — nên TRÍ NHỚ của agent nằm hoàn toàn ở state của harness.

Hệ quả debug: nếu agent "quên" kết quả tool, hỏi ngay: observation có được append vào state không? Có được đưa vào prompt gửi LLM ở vòng sau không?`,
  },
  {
    match: /tool|công cụ|registry/i,
    reply: () => `Tool trong harness = một function + schema mô tả. Registry = dict {tên: function}. Khi LLM trả {"tool": "read_file", "args": {...}}, executor tra registry và gọi động.

Điểm hay gãy: tên tool LLM sinh ra không có trong registry (typo / hallucination) → executor phải trả error observation, không được crash.`,
  },
  {
    match: /debug|lỗi|bug|sai/i,
    reply: () => `Quy trình debug của kỹ sư:
1. ĐỊNH VỊ — tìm mắt xích ĐẦU TIÊN lệch kỳ vọng trong chuỗi data flow (đọc log)
2. QUAN SÁT — xem dữ liệu thật tại mắt xích đó
3. GIẢ THUYẾT — "nếu X sai thì sẽ thấy Y"
4. KIỂM CHỨNG — một hành động chẩn đoán tối thiểu

Sai lầm kinh điển: sửa mắt xích cuối khi lỗi ở mắt xích đầu. Trong lab debug hiện tại: hãy check log xem LLM sinh args đúng chưa TRƯỚC KHI kết luận LLM sai.`,
  },
  {
    match: /gợi ý|hint|bí|kẹt|stuck/i,
    reply: (l) => l ? lessonHint(l) : 'Hãy nói tôi biết bạn đang kẹt ở bài/lab nào để tôi gợi ý theo tầng — không tiết lộ đáp án ngay.',
  },
  {
    match: /function|hàm/i,
    reply: () => `Function = hợp đồng: nhận params → trả return, che giấu implementation. Hỏi 4 câu khi đọc một hàm: nhận gì? trả gì? làm gì bên trong? lỗi gì có thể xảy ra?

Trong harness, mỗi tool là một function trả dict {"ok": bool, ...} — lỗi được trả về dạng DỮ LIỆU thay vì bung exception, để loop biến nó thành observation cho LLM.`,
  },
];

export class DemoTutor implements TutorProvider {
  name = 'Demo Tutor (rule-based)';
  isDemo = true;
  async respond(message: string, ctx: TutorContext): Promise<TutorReply> {
    const lesson = ctx.lessonId ? getLesson(ctx.lessonId) : undefined;
    for (const r of RULES) {
      if (r.match.test(message)) return { text: r.reply(lesson), demo: true };
    }
    if (lesson) return { text: lessonHint(lesson), demo: true };
    return { text: GENERIC, demo: true };
  }
}

let provider: TutorProvider | null = null;
export function getTutor(): TutorProvider {
  if (!provider) provider = new DemoTutor();
  return provider;
}
