import { useState, useCallback } from 'react';

export namespace KTGT {
  export interface Course {
    id: string;
    name: string;
    instructor: string;
    studentsCount: number;
    description: string;
    status: 'Open' | 'Closed' | 'Paused';
  }
}

export default () => {
  const [courses, setCourses] = useState<KTGT.Course[]>([]);

  const getData = useCallback(() => {
    const c = JSON.parse(localStorage.getItem('ktgt_courses') || '[]');
    setCourses(c);
  }, []);

  const saveCourses = useCallback((data: KTGT.Course[]) => {
    localStorage.setItem('ktgt_courses', JSON.stringify(data));
    setCourses(data);
  }, []);

  return {
    courses,
    getData,
    saveCourses,
  };
};
