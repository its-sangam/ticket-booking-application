import { createRootRoute } from '@tanstack/react-router'
import { Layout } from '../components/shared/Layout'

export const Route = createRootRoute({
  component: () => <Layout />,
})