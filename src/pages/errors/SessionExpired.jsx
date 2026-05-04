import { Link } from "react-router-dom";

export default function SessionExpired() {
    return (
        <div className="text-center mt-20">
            <h1 className="text-2xl font-bold">Session Expired</h1>
            <p>Please login again.</p>
            <Link to="/" className="text-blue-600 underline">
                Login
            </Link>
        </div>
    );
}
