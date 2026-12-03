import { SignOut } from '@phosphor-icons/react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/context/AuthContext';

export function SettingsPage() {
  const { user, loading, logout } = useAuth();
  const navigate = useNavigate();

  function handleLogout() {
    logout();
    navigate('/login', { replace: true });
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center w-full h-full">
        <span className="text-gray-500">Carregando...</span>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="w-full max-w-[1200px] mx-auto" role="alert">
        Não foi possível carregar os dados do usuário.
      </div>
    );
  }

  return (
    <main className="w-full max-w-[1200px] mx-auto">
      <h1 className="text-3xl font-bold mb-6">Configurações</h1>

      <section className="card bg-base-100 shadow-sm">
        <div className="card-body items-center text-center">
          <div className="avatar">
            <div className="w-24 rounded-full border border-base-300">
              <img src={user.avatarUrl} alt={`Foto de ${user.name}`} />
            </div>
          </div>

          <h2 className="card-title mt-2">{user.name}</h2>

          <button
            type="button"
            className="btn btn-error mt-4"
            onClick={handleLogout}
          >
            <SignOut size={20} />
            Sair
          </button>
        </div>
      </section>
    </main>
  );
}
