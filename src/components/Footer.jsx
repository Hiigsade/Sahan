import { copy } from '../data/sahanData';

export function Footer({ lang }) {
  const t = copy[lang];

  return (
    <footer className="studio-footer">
      <div className="container footer-inner">
        <div>{t.footer_copy}</div>
        <div className="footer-links">
          <a href="#creators">{t.nav_creators}</a>
          <a href="#categories">{t.nav_categories}</a>
          <a href="#packages">{t.footer_terms}</a>
          <a href="tel:+252637747744">{t.footer_contact}</a>
        </div>
      </div>
    </footer>
  );
}
