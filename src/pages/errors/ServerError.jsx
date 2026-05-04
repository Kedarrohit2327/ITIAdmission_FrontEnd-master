import { useNavigate } from "react-router-dom";

export default function ServerError() {
    const navigate = useNavigate();

    return (
        <div className="min-h-screen flex items-center justify-center bg-gray-50 px-4">
            <div className="max-w-md w-full text-center bg-white shadow-lg rounded-lg p-8">
                <h1 className="text-6xl font-bold text-red-600">500</h1>

                <h2 className="mt-4 text-xl font-semibold text-gray-800">
                    Internal Server Error
                </h2>

                <p className="mt-2 text-gray-600">
                    Something went wrong on our side.
                    Please try again later or contact support if the issue persists.
                </p>

                <div className="mt-6 flex justify-center gap-4">
                    <button
                        onClick={() => window.location.reload()}
                        className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
                    >
                        Retry
                    </button>

                    <button
                        onClick={() => navigate("/", { replace: true })}
                        className="px-4 py-2 border border-gray-300 rounded hover:bg-gray-100"
                    >
                        Go Home
                    </button>
                </div>
            </div>
        </div>
    );
}
