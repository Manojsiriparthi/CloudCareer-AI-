import type { Course, InterviewQuestion, Lab, ResumeReport, Role } from '@/types'

/**
 * Content access for the pages. Each function is async and loads its data on
 * demand, so Phase 2 can swap the import for an API call without page changes.
 */
export const getCourses = async (): Promise<Course[]> => (await import('@/data/courses')).courses
export const getLabs = async (): Promise<Lab[]> => (await import('@/data/labs')).labs
export const getQuestions = async (): Promise<InterviewQuestion[]> => (await import('@/data/questions')).questions
export const getRoles = async (): Promise<Role[]> => (await import('@/data/roles')).roles
export const getSampleReport = async (): Promise<ResumeReport> => (await import('@/data/samples')).sampleReport
export const getSampleDashboard = async () => (await import('@/data/samples')).sampleDashboard
export const getSampleAdmin = async () => (await import('@/data/samples')).sampleAdmin
