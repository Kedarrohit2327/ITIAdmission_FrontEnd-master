import { useAuth } from "../../hooks/AuthProvider";
import { useUI } from "../../hooks/UIProvider";
import { useMenuTree } from "../../api/hooks/menu/useMenuTree";
import Navbar from "./Navbar";

export default function Navigation() {
  const { userInfo } = useAuth();
  const { language } = useUI();

  const userId   = userInfo?.UserId   ?? userInfo?.userId   ?? 0;
  const userRole = userInfo?.Role     ?? userInfo?.role     ?? 'public';

  const { tree, loading } = useMenuTree(userId, language);

  return (
    <Navbar
      menuData={loading ? [] : tree}
      userId={userId}
      userRole={userRole}
      language={language}
    />
  );
}
