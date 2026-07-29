import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

function Footer() {
  const { t } = useTranslation();

  return (
    <footer className="bg-ink dark:bg-[#0D0C14] text-gray-400 mt-12">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-10 grid grid-cols-1 sm:grid-cols-3 gap-8">
        <div>
          <p className="text-paper font-display text-lg mb-2">EventMaekel</p>
          <p className="text-sm leading-relaxed">{t('footer.about')}</p>
        </div>

        <div>
          <p className="text-paper text-sm font-medium mb-2">{t('footer.quickLinks')}</p>
          <div className="flex flex-col gap-1.5 text-sm">
            <Link to="/" className="hover:text-paper">{t('nav.events')}</Link>
            <Link to="/create-event" className="hover:text-paper">{t('myEvents.newEvent')}</Link>
            <Link to="/login" className="hover:text-paper">{t('nav.login')}</Link>
          </div>
        </div>

        <div>
          <p className="text-paper text-sm font-medium mb-2">{t('footer.contact')}</p>
          <div className="flex flex-col gap-1.5 text-sm">
            <a href="mailto:helenbenti84@gmail.com" className="hover:text-paper">helenbenti84@gmail.com</a>
            <span>Addis Ababa, Ethiopia</span>
          </div>
        </div>
      </div>

      <div className="border-t border-white/10 px-4 sm:px-6 py-4 text-center text-xs">
        © {new Date().getFullYear()} EventMaekel. {t('footer.rights')}
      </div>
    </footer>
  );
}

export default Footer;