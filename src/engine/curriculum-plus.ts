// Thin re-export layer so progress.ts can import from one place
// without circular dependency issues.
export { curriculum, getModule, getLesson, allLessons } from './curriculum';
export { labs, getLab, labsForModule } from './labs';
export { diagrams } from './diagrams';
export { projectComponents, projectMilestones } from './project';
