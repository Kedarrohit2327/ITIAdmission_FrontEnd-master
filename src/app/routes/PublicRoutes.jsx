import { Routes, Route } from "react-router-dom";

export default function PublicRoutes() {
    return (
        <Routes>
            <Route index element={<Home />} />
          
        </Routes>
    );
}
