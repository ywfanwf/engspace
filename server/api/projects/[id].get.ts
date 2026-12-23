import { fetchProject, toPublicProject } from '../../utils/projects'

export default defineEventHandler(async (event) => {
  const session = await requireUser(event)
  const id = getRouterParam(event, 'id')
  if (!id) {
    throw notFound('Project not found')
  }

  const project = await fetchProject(id, session.user.id)
  if (!project) {
    throw notFound('Project not found')
  }

  return await toPublicProject(project, { includeHistory: true })
})
