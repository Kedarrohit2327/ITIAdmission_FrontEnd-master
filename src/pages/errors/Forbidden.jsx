import { useNavigate } from "react-router-dom";
import { useAuth } from "../../hooks/AuthProvider";

export default function Forbidden() {
    const navigate = useNavigate();
    const { userInfo } = useAuth();

    return (
        <div className="min-h-screen flex items-center justify-center bg-gray-50 px-4">
            <div className="max-w-md w-full text-center bg-white shadow-lg rounded-lg p-8">
                <h1 className="text-6xl font-bold text-yellow-500">403</h1>

                <h2 className="mt-4 text-xl font-semibold text-gray-800">
                    Access Forbidden
                </h2>

                <p className="mt-2 text-gray-600">
                    {userInfo
                        ? "You don’t have permission to access this page."
                        : "You must be logged in to view this page."}
                </p>

                <div className="mt-6 flex justify-center gap-4">
                    <button
                        onClick={() => navigate(-1)}
                        className="px-4 py-2 border border-gray-300 rounded hover:bg-gray-100"
                    >
                        Go Back
                    </button>

                    <button
                        onClick={() => navigate("/", { replace: true })}
                        className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
                    >
                        Go Home
                    </button>
                </div>
            </div>
        </div>
    );
}
