import { createAdminSupabaseClient, createServerSupabaseClient } from '@/lib/supabase/server';
import { LEARNING_PATHS_CATALOG } from '@/data/learning-catalog';

export async function ensureCatalogTopicsSynced(slug: string): Promise<{
  pathId: string | null;
  topicIdByTitle: Record<string, string>;
}> {
  const catalogPath = LEARNING_PATHS_CATALOG.find((p) => p.slug === slug);
  const adminDb = createAdminSupabaseClient();
  const serverDb = adminDb ?? (await createServerSupabaseClient());
  const topicIdByTitle: Record<string, string> = {};

  if (!serverDb || !catalogPath) {
    return { pathId: null, topicIdByTitle };
  }

  let { data: dbPath } = await serverDb
    .from('learning_paths')
    .select(
      'id, learning_modules(id, title, order_index, learning_topics(id, title, order_index))'
    )
    .eq('slug', slug)
    .maybeSingle();

  // If the path isn't seeded yet and admin client is available, insert it
  if (!dbPath && adminDb) {
    const { data: created } = await adminDb
      .from('learning_paths')
      .upsert(
        {
          slug: catalogPath.slug,
          title: catalogPath.title,
          category: catalogPath.category,
          description: catalogPath.description,
          introduction: catalogPath.introduction,
          prerequisites: catalogPath.prerequisites,
          estimated_hours: catalogPath.estimatedHours,
          difficulty: catalogPath.difficulty,
          is_published: true,
        },
        { onConflict: 'slug' }
      )
      .select('id')
      .single();

    if (created?.id) {
      dbPath = { id: created.id, learning_modules: [] };
    }
  }

  if (!dbPath) return { pathId: null, topicIdByTitle };

  const existingModules = (dbPath.learning_modules ?? []) as {
    id: string;
    title: string;
    order_index: number;
    learning_topics: { id: string; title: string; order_index: number }[];
  }[];

  for (const m of existingModules) {
    for (const t of m.learning_topics ?? []) {
      topicIdByTitle[t.title] = t.id;
    }
  }

  // Non-destructively insert any catalog modules/topics missing in DB so checkboxes always persist
  if (adminDb) {
    const existingModByTitle = new Map(existingModules.map((m) => [m.title, m]));

    for (let mIdx = 0; mIdx < catalogPath.modules.length; mIdx++) {
      const catMod = catalogPath.modules[mIdx];
      let modId = existingModByTitle.get(catMod.title)?.id;

      if (!modId) {
        const { data: modRow } = await adminDb
          .from('learning_modules')
          .insert({
            path_id: dbPath.id,
            title: catMod.title,
            description: catMod.description,
            order_index: mIdx + 1,
            learning_objectives: catMod.learningObjectives,
            depth_notes: catMod.depthNotes,
          })
          .select('id')
          .single();
        modId = modRow?.id;
      }

      if (!modId) continue;

      for (let tIdx = 0; tIdx < catMod.topics.length; tIdx++) {
        const catTopic = catMod.topics[tIdx];
        if (!topicIdByTitle[catTopic.title]) {
          const { data: topicRow } = await adminDb
            .from('learning_topics')
            .insert({
              module_id: modId,
              title: catTopic.title,
              summary: catTopic.summary,
              depth_level: catTopic.depthLevel,
              study_methods: catTopic.studyMethods,
              practical_examples: catTopic.practicalExamples,
              practice_exercises: catTopic.practiceExercises,
              estimated_minutes: catTopic.estimatedMinutes,
              order_index: tIdx + 1,
            })
            .select('id')
            .single();
          if (topicRow?.id) {
            topicIdByTitle[catTopic.title] = topicRow.id;
          }
        }
      }
    }
  }

  return { pathId: dbPath.id, topicIdByTitle };
}
