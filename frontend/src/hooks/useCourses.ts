import { useState, useEffect, useCallback } from 'react';
import { Course } from '../data/mockCourses';
import { User } from '../data/mockUsers';
import { api } from '../utils/api';

export function useCourses(currentUser: User | null) {
  const [courses, setCourses] = useState<Course[]>([]);
  const [activeCourseId, setActiveCourseId] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchCourses = useCallback(async () => {
    if (!currentUser) {
      setCourses([]);
      return;
    }
    setIsLoading(true);
    setError(null);
    try {
      const data = await api.getCourses();
      setCourses(Array.isArray(data) ? data : []);
    } catch (err: any) {
      setError(err.message || 'Failed to load courses');
    } finally {
      setIsLoading(false);
    }
  }, [currentUser]);

  useEffect(() => {
    fetchCourses();
  }, [fetchCourses, currentUser]);

  const activeCourse = courses.find((c) => c.id === activeCourseId) || null;

  const createCourse = useCallback(
    async (data: { code: string; title: string; description?: string }) => {
      setIsLoading(true);
      setError(null);
      try {
        const newCourse = await api.createCourse(data);
        await fetchCourses();
        return newCourse;
      } catch (err: any) {
        setError(err.message || 'Failed to create course');
        throw err;
      } finally {
        setIsLoading(false);
      }
    },
    [fetchCourses]
  );

  const enrollStudent = useCallback(
    async (courseId: string, studentIdentifier: string) => {
      setIsLoading(true);
      setError(null);
      try {
        const res = await api.enrollStudent(courseId, studentIdentifier);
        await fetchCourses();
        return res;
      } catch (err: any) {
        setError(err.message || 'Failed to enroll student');
        throw err;
      } finally {
        setIsLoading(false);
      }
    },
    [fetchCourses]
  );

  const deleteCourse = useCallback(
    async (courseId: string) => {
      setIsLoading(true);
      setError(null);
      try {
        await api.deleteCourse(courseId);
        setCourses((prev) => prev.filter((c) => c.id !== courseId));
        if (activeCourseId === courseId) {
          setActiveCourseId(null);
        }
        await fetchCourses();
      } catch (err: any) {
        setError(err.message || 'Failed to delete course');
        throw err;
      } finally {
        setIsLoading(false);
      }
    },
    [fetchCourses, activeCourseId]
  );

  return {
    courses,
    activeCourse,
    activeCourseId,
    setActiveCourseId,
    isLoading,
    error,
    refetchCourses: fetchCourses,
    createCourse,
    enrollStudent,
    deleteCourse,
  };
}
