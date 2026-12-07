import { asset } from '../assets';
import { usePrototypeCopy } from '../prototype-typography';
import { Icon } from './ui';

const socialNames = { vk: 'ВКонтакте', rutube: 'Rutube', max: 'MAX', dzen: 'Дзен' };
const footerNetworks = ['vk', 'rutube', 'max', 'dzen'] as const;
const contactNetworks = ['vk', 'rutube', 'dzen'] as const;
const documents = ['Политика конфиденциальности', 'Пользовательские документы', 'Обработка персональных данных', 'Cookie'];

type SocialLinks = Partial<Record<keyof typeof socialNames, string>>;

export function Socials({ footer = false, all = footer, links, onMissing }: {
  footer?: boolean;
  all?: boolean;
  links?: SocialLinks;
  onMissing: (name: string) => void;
}) {
  const copy = usePrototypeCopy();
  const networks = all ? footerNetworks : contactNetworks;
  return <div className={`socials ${footer ? 'socials--footer' : ''}`}>
    {networks.map(network => {
      const url = links?.[network];
      const name = socialNames[network];
      const icon = <Icon name={network} />;
      return url
        ? <a key={network} className="social-button" href={url} target="_blank" rel="noopener noreferrer" aria-label={copy(`Риф Fm — ${name} (откроется в новой вкладке)`)}>{icon}</a>
        : <button key={network} type="button" className="social-button" aria-label={copy(`Риф Fm — ${name}`)} onClick={() => onMissing(name)}>{icon}</button>;
    })}
  </div>;
}

export function Footer({ stationUrl = '', socialLinks, onPending, onMissingSocial }: {
  stationUrl?: string;
  socialLinks?: SocialLinks;
  onPending: (title: string) => void;
  onMissingSocial: (name: string) => void;
}) {
  const copy = usePrototypeCopy();
  return <footer className="footer">
    <div className="container footer__inner">
      <a href={`${stationUrl}#air`} className="footer__logo" aria-label={copy('Риф Fm — к эфиру')}>
        <img src={asset('logo-footer.svg')} alt={copy('Риф Fm — на волне моего сердца, 95,2 Fm')} width="280" height="280" loading="lazy" />
      </a>
      <div className="footer__right">
        <div className="footer__columns">
          <div>
            <h3>Радио</h3>
            <a href={`${stationUrl}#air`}>Слушать эфир</a>
            <a href={`${stationUrl}#schedule`}>Расписание</a>
          </div>
          <div>
            <h3>О нас</h3>
            <a href={`${stationUrl}#about`}>О радиостанции</a>
            <a href={`${stationUrl}#contacts`}>Контакты</a>
            <button type="button" onClick={() => onPending('Рекламодателям')}>Рекламодателям</button>
            <button type="button" onClick={() => onPending('Партнёрам')}>Партнёрам</button>
          </div>
          <div>
            <h3>Документы</h3>
            {documents.map(label => <button key={label} type="button" onClick={() => onPending(label)}>{label}</button>)}
          </div>
        </div>
        <div className="footer__bottom">
          <p>{copy('© 2026 Радиостанция Риф Fm · 95,2 Fm')}</p>
          <Socials footer links={socialLinks} onMissing={onMissingSocial} />
        </div>
      </div>
    </div>
  </footer>;
}

export function Seabed() {
  return <div className="seabed">
    <img src={asset('seabed.png')} width="1920" height="194" alt="" loading="lazy" />
  </div>;
}
