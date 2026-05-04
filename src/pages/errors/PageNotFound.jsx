import { Link } from "react-router-dom";

export default function PageNotFound() {
    return (
        <div className="text-center mt-20">
            <h1 className="text-3xl font-bold">404</h1>
            <p className="mt-2">Page not found</p>
            <Link to="/" className="text-blue-600 underline mt-4 inline-block">
                Back to Home
            </Link>
        </div>
    );
}
