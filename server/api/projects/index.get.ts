import { listProjects, toPublicProject } from '../../utils/projects'

export default defineEventHandler(async (event) => {
  const session = await requireUser(event)
  const rows = await listProjects(session.user.id)
  return await Promise.all(rows.map(toPublicProject))
})
