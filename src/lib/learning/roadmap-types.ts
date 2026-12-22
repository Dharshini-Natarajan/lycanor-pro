export interface YouTubeResource {
  title: string;
  channel: string;
  url: string;
}

export interface RoadmapTopic {
  id: string;
  title: string;
  summary: string;
  explanation: string;
  subtopics: string[];
  learningObjectives: string[];
  depthLevel: string;
  studyMethods: string[];
  practicalExamples: string;
  practiceExercises: string;
  miniProjectSuggestion: string;
  estimatedMinutes: number;
  youtubeLinks: YouTubeResource[];
  resources: { title: string; type: 'documentation' | 'video' | 'article' | 'exercise'; url: string }[];
}

export interface RoadmapModule {
  id: string;
  title: string;
  description: string;
  learningObjectives: string[];
  depthNotes: string;
  assignmentTitle: string;
  assignmentInstructions: string;
  evaluationCriteria: string[];
  topics: RoadmapTopic[];
}

export interface LearningPathCatalogItem {
  slug: string;
  title: string;
  category: string;
  description: string;
  introduction: string;
  prerequisites: string[];
  estimatedHours: number;
  difficulty: string;
  miniProjects: string[];
  finalProjectBrief: {
    title: string;
    description: string;
    deliverables: string[];
  };
  modules: RoadmapModule[];
}

export interface CustomRoadmapLevelTopic {
  key: string;
  title: string;
  explanation: string;
  subtopics: string[];
  learningObjectives: string[];
  recommendedResources: { title: string; url: string; kind: 'documentation' | 'article' | 'course' }[];
  youtubeLinks: YouTubeResource[];
  practicalExercises: string[];
  miniProjectSuggestion: string;
  estimatedMinutes: number;
}

export interface CustomRoadmapLevel {
  levelNumber: number;
  levelTitle: string;
  levelGoal: string;
  topics: CustomRoadmapLevelTopic[];
}

export function ytSearchUrl(query: string): string {
  return `https://www.youtube.com/results?search_query=${encodeURIComponent(query)}`;
}
