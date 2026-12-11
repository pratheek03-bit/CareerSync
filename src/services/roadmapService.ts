
import { getSupabaseClient } from '../lib/supabase';
import { RoadmapPhase } from '../types';

export interface RoadmapInput {
  targetRole: string;
  currentSkills: string;
  timeline: string;
}

export interface ActiveRoadmap {
  id: string;
  targetRole: string;
  currentSkills: string;
  timeline: string;
  phases: RoadmapPhase[];
}

interface GenerateRoadmapResponse {
  success: boolean;
  roadmapId: string;
}

export const roadmapService = {
  async getActiveRoadmap(): Promise<ActiveRoadmap | null> {
    const supabase = getSupabaseClient();

    const { data: userData, error: authError } =
      await supabase.auth.getUser();

    if (authError || !userData.user) {
      throw new Error('You must be logged in to access your roadmap.');
    }

    const { data: roadmap, error } = await supabase
      .from('candidate_roadmaps')
      .select('id, target_role, current_skills, timeline')
      .eq('candidate_id', userData.user.id)
      .eq('is_active', true)
      .maybeSingle();

    if (error) throw error;
    if (!roadmap) return null;

    const { data: phases, error: phaseError } = await supabase
      .from('roadmap_phases')
      .select(`
        id,
        phase_number,
        phase_label,
        title,
        recommended_note,
        estimated_hours,
        roadmap_tasks (
          id,
          label,
          completed,
          sort_order
        )
      `)
      .eq('roadmap_id', roadmap.id)
      .order('phase_number');

    if (phaseError) throw phaseError;

    const mappedPhases: RoadmapPhase[] = (phases ?? []).map(
      (phase: any) => ({
        id: phase.id,
        phaseLabel: phase.phase_label,
        title: phase.title,
        recommendedNote: phase.recommended_note,
        estimatedHours: phase.estimated_hours,
        tasks: (phase.roadmap_tasks ?? [])
          .sort(
            (a: any, b: any) => a.sort_order - b.sort_order
          )
          .map((task: any) => ({
            id: task.id,
            label: task.label,
            completed: task.completed,
          })),
      })
    );

    return {
      id: roadmap.id,
      targetRole: roadmap.target_role,
      currentSkills: roadmap.current_skills,
      timeline: roadmap.timeline,
      phases: mappedPhases,
    };
  },

  async toggleTask(
    phaseId: string,
    taskId: string,
    completed: boolean
  ): Promise<void> {
    const supabase = getSupabaseClient();

    const { error } = await supabase
      .from('roadmap_tasks')
      .update({ completed })
      .eq('id', taskId)
      .eq('phase_id', phaseId);

    if (error) throw error;
  },

  async generateRoadmap(
    input: RoadmapInput
  ): Promise<ActiveRoadmap> {
    const supabase = getSupabaseClient();

    const { data: userData, error: authError } =
      await supabase.auth.getUser();

    if (authError || !userData.user) {
      throw new Error('You must be logged in to generate a roadmap.');
    }

    const { data, error } = await supabase.functions.invoke(
      'generate-roadmap',
      {
        body: {
          targetRole: input.targetRole,
          currentSkills: input.currentSkills,
          timeline: input.timeline,
        },
      }
    );

    if (error) {
      console.error('Roadmap generation request failed:', error);
      throw new Error(
        'Unable to generate your roadmap. Check the browser console and Supabase Edge Function logs.'
      );
    }

    const result = data as GenerateRoadmapResponse;

    if (!result?.success || !result.roadmapId) {
      throw new Error(
        'The AI returned an invalid roadmap response.'
      );
    }

    const savedRoadmap = await this.getActiveRoadmap();

    if (!savedRoadmap || savedRoadmap.id !== result.roadmapId) {
      throw new Error(
        'The generated roadmap was not found in the database.'
      );
    }

    return savedRoadmap;
  },
};
