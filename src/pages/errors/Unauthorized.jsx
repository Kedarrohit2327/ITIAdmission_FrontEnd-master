import { Link } from "react-router-dom";

export default function Unauthorized() {
    return (
        <div className="text-center mt-20">
            <h1 className="text-2xl font-bold">403 – Unauthorized</h1>
            <p className="mt-2">You do not have permission to access this page.</p>
            <Link to="/" className="text-blue-600 underline mt-4 inline-block">
                Go Home
            </Link>
        </div>
    );
}
