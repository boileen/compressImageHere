import { Link } from 'react-router-dom'
import PageStub from './PageStub.jsx'

export default function NotFoundPage() {
  return (
    <div>
      <PageStub
        title="Page Not Found"
        description="That route does not exist. Head back to the studio and pick a tool."
        phase="404"
      />
      <div className="mx-auto -mt-space-md max-w-5xl px-margin-mobile md:px-margin">
        <Link to="/" className="font-label-md text-primary hover:underline">
          ← Back to Image Resizer
        </Link>
      </div>
    </div>
  )
}
