
import { getSupabaseClient } from '../lib/supabase';
import type {
  Course,
  CourseStatus,
} from '../types';

interface CandidateCourseRecord {
  id: string;
  status: Exclude<CourseStatus, 'Available'>;
  progress_percent: number;
}

interface CourseRecord {
  id: string;
  title: string;
  description: string;
  provider: Course['provider'];
  difficulty: Course['difficulty'];
  duration_hours: number;
  url: string;
  skill_gap_tag: string | null;
  candidate_courses: CandidateCourseRecord[] | null;
}

async function getCurrentUserId(): Promise<string> {
  const supabase = getSupabaseClient();

  const { data, error } = await supabase.auth.getUser();

  if (error || !data.user) {
    throw new Error('You must be signed in to manage courses.');
  }

  return data.user.id;
}

export const courseService = {
  async getCourses(): Promise<Course[]> {
    const supabase = getSupabaseClient();

    const { data, error } = await supabase
      .from('courses')
      .select(`
        id,
        title,
        description,
        provider,
        difficulty,
        duration_hours,
        url,
        skill_gap_tag,
        candidate_courses (
          id,
          status,
          progress_percent
        )
      `)
      .eq('is_published', true)
      .order('created_at', { ascending: false });

    if (error) {
      throw new Error(`Unable to load courses: ${error.message}`);
    }

    return ((data ?? []) as unknown as CourseRecord[]).map((record) => {
      const candidateCourse = record.candidate_courses?.[0];

      return {
        id: record.id,
        title: record.title,
        description: record.description,
        provider: record.provider,
        difficulty: record.difficulty,
        durationHours: record.duration_hours,
        url: record.url,
        skillGapTag: record.skill_gap_tag ?? undefined,
        status: candidateCourse?.status ?? 'Available',
        progressPercent: candidateCourse?.progress_percent,
      };
    });
  },

  async saveCourse(courseId: string): Promise<void> {
    const supabase = getSupabaseClient();
    const candidateId = await getCurrentUserId();

    const { error } = await supabase
      .from('candidate_courses')
      .upsert(
        {
          candidate_id: candidateId,
          course_id: courseId,
          status: 'Saved',
          progress_percent: 0,
        },
        {
          onConflict: 'candidate_id,course_id',
          ignoreDuplicates: true,
        }
      );

    if (error) {
      throw new Error(`Unable to save course: ${error.message}`);
    }
  },

  async enrollCourse(courseId: string): Promise<void> {
    const supabase = getSupabaseClient();
    const candidateId = await getCurrentUserId();

    const { data: existing, error: fetchError } = await supabase
      .from('candidate_courses')
      .select('status')
      .eq('candidate_id', candidateId)
      .eq('course_id', courseId)
      .maybeSingle();

    if (fetchError) {
      throw new Error(`Unable to check course status: ${fetchError.message}`);
    }

    if (existing?.status === 'Completed') {
      throw new Error('This course is already completed.');
    }

    const { error } = await supabase
      .from('candidate_courses')
      .upsert(
        {
          candidate_id: candidateId,
          course_id: courseId,
          status: 'Enrolled',
          progress_percent: 0,
          enrolled_at: new Date().toISOString(),
        },
        {
          onConflict: 'candidate_id,course_id',
        }
      );

    if (error) {
      throw new Error(`Unable to enroll in course: ${error.message}`);
    }
  },

  async updateProgress(
    courseId: string,
    progressPercent: number
  ): Promise<void> {
    if (
      !Number.isInteger(progressPercent) ||
      progressPercent < 0 ||
      progressPercent > 100
    ) {
      throw new Error('Progress must be a whole number between 0 and 100.');
    }

    const supabase = getSupabaseClient();
    const candidateId = await getCurrentUserId();

    const { data: existing, error: fetchError } = await supabase
      .from('candidate_courses')
      .select('status')
      .eq('candidate_id', candidateId)
      .eq('course_id', courseId)
      .maybeSingle();

    if (fetchError) {
      throw new Error(`Unable to check course status: ${fetchError.message}`);
    }

    if (!existing || existing.status === 'Saved') {
      throw new Error('Enroll in this course before updating progress.');
    }

    if (existing.status === 'Completed') {
      throw new Error('This course is already completed.');
    }

    const completed = progressPercent === 100;

    const { error } = await supabase
      .from('candidate_courses')
      .update({
        status: completed ? 'Completed' : 'Enrolled',
        progress_percent: progressPercent,
        completed_at: completed ? new Date().toISOString() : null,
      })
      .eq('candidate_id', candidateId)
      .eq('course_id', courseId);

    if (error) {
      throw new Error(`Unable to update progress: ${error.message}`);
    }
  },

  async removeCourse(courseId: string): Promise<void> {
    const supabase = getSupabaseClient();
    const candidateId = await getCurrentUserId();

    const { error } = await supabase
      .from('candidate_courses')
      .delete()
      .eq('candidate_id', candidateId)
      .eq('course_id', courseId);

    if (error) {
      throw new Error(`Unable to remove course: ${error.message}`);
    }
  },
};
