import { LayoutDashboard, ArrowLeftRight, CreditCard, Tags } from 'lucide-react';

/**
 * Barra de navegação por abas principais da aplicação.
 */
export default function NavTabs({
  activeTab,
  onChangeTab,
  totalMovimentacoes,
  totalCartoes,
  totalCategorias,
}) {
  return (
    <nav className="nav-tabs">
      <div className="nav-tabs-content">
        <button
          type="button"
          className={`nav-tab-btn ${activeTab === 'dashboard' ? 'active' : ''}`}
          onClick={() => onChangeTab('dashboard')}
        >
          <LayoutDashboard size={18} />
          Dashboard
        </button>
        <button
          type="button"
          className={`nav-tab-btn ${activeTab === 'movimentacoes' ? 'active' : ''}`}
          onClick={() => onChangeTab('movimentacoes')}
        >
          <ArrowLeftRight size={18} />
          Movimentações ({totalMovimentacoes})
        </button>
        <button
          type="button"
          className={`nav-tab-btn ${activeTab === 'cartoes' ? 'active' : ''}`}
          onClick={() => onChangeTab('cartoes')}
        >
          <CreditCard size={18} />
          Cartões ({totalCartoes})
        </button>
        <button
          type="button"
          className={`nav-tab-btn ${activeTab === 'categorias' ? 'active' : ''}`}
          onClick={() => onChangeTab('categorias')}
        >
          <Tags size={18} />
          Categorias ({totalCategorias})
        </button>
      </div>
    </nav>
  );
}
