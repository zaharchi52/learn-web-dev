export default function Header() {
  return (
    <header className="site-header">
      <div className="site-header__inner">
        <a className="brand" href="#top" aria-label="ЧЕРТА — к началу страницы">
          ЧЕРТА
        </a>

        <nav className="main-nav" aria-label="Главная навигация">
          <a className="main-nav__link" href="#top">УСЛУГИ</a>
          <a className="main-nav__link" href="#top">ГАЛЕРЕЯ</a>
          <a className="main-nav__link" href="#top">МАСТЕРА</a>
          <a className="main-nav__link" href="#top">ОТЗЫВЫ</a>
          <a className="main-nav__link" href="#contacts">КОНТАКТЫ</a>
        </nav>
      </div>
    </header>
  );
}
