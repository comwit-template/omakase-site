'use client'

import { ContentPage } from '../counter/content-page'
import { CourseForm } from './course-form'

export default function AdminCourse() {
  return <ContentPage title="코스와 재료" Form={CourseForm} />
}
