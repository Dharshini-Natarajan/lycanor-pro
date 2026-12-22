export interface BadgeDefinition {
  key: string;
  title: string;
  category: 'learning' | 'project' | 'platform';
  description: string;
  requirementLabel: string;
  color: string;
}

export const BADGE_CATALOG: BadgeDefinition[] = [
  {
    key: 'first_step',
    title: 'First Step',
    category: 'learning',
    description: 'Completed your very first structured learning topic on LYCANOR.',
    requirementLabel: 'Complete at least 1 roadmap topic',
    color: '#09090B',
  },
  {
    key: 'consistent_learner',
    title: 'Consistent Learner',
    category: 'learning',
    description: 'Maintained active daily study sessions across 3 or more consecutive days.',
    requirementLabel: 'Reach a 3-day study streak',
    color: '#18181B',
  },
  {
    key: 'knowledge_explorer',
    title: 'Knowledge Explorer',
    category: 'learning',
    description: 'Built momentum across multiple modules by completing 5+ curriculum topics.',
    requirementLabel: 'Complete 5+ roadmap topics',
    color: '#27272A',
  },
  {
    key: 'roadmap_champion',
    title: 'Roadmap Champion',
    category: 'learning',
    description: 'Completed 100% of a structured career or skill roadmap.',
    requirementLabel: 'Complete an entire learning roadmap (100%)',
    color: '#09090B',
  },
  {
    key: 'first_project',
    title: 'First Project',
    category: 'project',
    description: 'Submitted your first practical project or hands-on assignment for evaluation.',
    requirementLabel: 'Submit at least 1 project or assignment',
    color: '#3F3F46',
  },
  {
    key: 'project_builder',
    title: 'Project Builder',
    category: 'project',
    description: 'Demonstrated consistency by building and submitting multiple practical projects.',
    requirementLabel: 'Submit 2+ practical projects',
    color: '#18181B',
  },
  {
    key: 'skill_demonstrator',
    title: 'Skill Demonstrator',
    category: 'project',
    description: 'Verified practical competency through approved coursework or evidenced project analysis.',
    requirementLabel: 'Earn 1+ Demonstrated skill in Skill-Gap Analysis or an approved review',
    color: '#27272A',
  },
  {
    key: 'active_contributor',
    title: 'Active Contributor',
    category: 'platform',
    description: 'Shared learning progress, builds, or insights with the LYCANOR community.',
    requirementLabel: 'Publish 2+ community posts',
    color: '#52525B',
  },
  {
    key: 'learning_excellence',
    title: 'Learning Excellence',
    category: 'platform',
    description: 'Dedicated 5+ focused study hours or reached 70%+ evidenced career skill readiness.',
    requirementLabel: 'Log 5+ study hours OR reach 70%+ evidenced skill readiness',
    color: '#09090B',
  },
  {
    key: 'milestone_achiever',
    title: 'Milestone Achiever',
    category: 'platform',
    description: 'Demonstrated well-rounded mastery across learning, projects, and community.',
    requirementLabel: 'Unlock 5+ LYCANOR achievement badges',
    color: '#18181B',
  },
];
