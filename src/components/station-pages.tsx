import { useState, type ComponentProps, type ReactNode } from 'react';
import { asset } from '../assets';
import { MusicCard } from '../music/card';
import { guestSection } from '../music/data';
import type { StationPageId } from '../music/navigation';
import { PrototypeScript, usePrototypeCopy } from '../prototype-typography';
import { Socials } from './footer';
import { StationSchedule } from './station-schedule';
import { Button, Heading, Icon } from './ui';

const contactGroups = [
  { title: 'Связаться с редакцией', cards: [
    { title: 'Письмо редакции', description: 'Вопросы о программах, эфире и ведущих. Отвечаем в течение рабочего дня.', email: 'info@rif.fm' },
    { title: 'Соцсети', description: 'Анонсы эфиров, новости и закулисье студии.' },
  ] },
  { title: 'Коллаборации и партнерство', cards: [
    { title: 'Реклама на радио', description: 'Ролики, спонсорство программ и интеграции в эфир. Медиакит пришлём по запросу.', email: 'info@rif.fm' },
    { title: 'Партнёрские проекты', description: 'Совместные эфиры, события и специальные проекты с Риф FM.', email: 'info@rif.fm' },
  ] },
];

const aboutIntro = [
  'Зачастую Риф – красивое место, куда хочется возвращаться. Каждый приходит к нему со своей историей и находит своё.',
  'В нашем эфире – эстрада, авторская песня, знакомые и новые голоса. На волне Риф FM можно услышать любимую песню, познакомиться с автором, кратко узнать о личностях поэтов, художников, книге или картине, о текущих событиях, о погоде, гороскопе и многое другое.',
  'В названии Риф FM слышен музыкальный рифф – короткая музыкальная фраза, по которой узнают композицию. Нам близка эта способность малого вмещать многое: мелодии – хранить воспоминание, голосу – передавать чувство, фразе – рассказывать о целой жизни, образу – менять привычный взгляд.',
];
const aboutMore = [
  'У морского рифа есть и другая сторона. Под спокойной водой может скрываться каменная гряда, встреча с которой опасна для корабля. В судьбах авторов случаются свои рифы, к счастью, одновременно открывающие скрытую красоту на глубинах – души, сердца, настроения.',
  'Иногда в такие времена рождаются песни, стихи, книги, картины. Пережитое обретает форму, которая однажды станет опорой для другого человека. Произведение может помочь решиться на разговор, прожить трудный день или сохранить память о радостном событии, придав Вам хорошее настроение.',
  'Как при сильном ветре моряки берут рифы, чтобы сохранить управляемость судна, так и искусство, творчество помогают человеку двигаться дальше и достигать своих берегов.',
];
const musicChoices = [
  ['Любимые песни', 'Мелодии, которые приятно услышать снова, и записи, которые редко звучат в эфире.'],
  ['Новые имена', 'Каждую неделю добавляем в эфир музыкантов, которые заслуживают вашего внимания.'],
  ['Живой звук', 'Концертные версии, акустика и записи из нашей студии.'],
  ['Без разнарядки', 'Нам важно, что остаётся с человеком после встречи с произведением.'],
];
const topics = ['История песен', 'Авторы и их судьбы', 'Концерты и фестивали', 'Кино и книги', 'Город и его люди',
  'Хорошие новости', 'Гости студии', 'Театральные постановки', 'Музеи и выставки'];
const team = [
  {
    title: 'Игорь Федоров', image: 'station-team-host.jpg', role: 'Ведущий «Истории одной песни»',
    description: 'Двадцать лет в эфире. Знает, кто играл на басу в каждой песне, которую ставит.',
  },
  {
    title: 'Анна Смирнова', image: 'station-team-news.jpg', role: 'Ведущая «Новостей»',
    description: 'Будит Москву с шести утра и точно знает, какая песня нужна в пробке на Садовом.',
  },
  {
    title: 'Евгений Петров', image: 'station-team-editor.jpg', role: 'Музыкальный редактор',
    description: 'Слушает по сто новых релизов в неделю, чтобы в эфир попали лучшие десять.',
  },
  {
    title: 'Марина Васильева', image: 'station-team-daytime.jpg', role: 'Ведущая «Дневного эфира»',
    description: 'Рассказывает о культуре города и зовёт в студию тех, кто её делает.',
  },
];

type SocialProps = Pick<ComponentProps<typeof Socials>, 'links' | 'onMissing'>;

function ContactsGroup({ group, socials }: { group: typeof contactGroups[number]; socials: SocialProps }) {
  const copy = usePrototypeCopy();
  return <section className="container station-page__section">
    <h2 className="station-page__heading">{group.title}</h2>
    <div className="contact-grid station-contacts__grid">
      {group.cards.map(card => <article className="contact-card" key={card.title}>
        <div className="contact-card__text"><h3>{card.title}</h3><p>{copy(card.description)}</p></div>
        {card.email ? <a className="button button--secondary button--m" href={`mailto:${card.email}`}><Icon name="mail" />{card.email}</a>
          : <Socials all {...socials} />}
      </article>)}
    </div>
  </section>;
}

function Contacts({ socials, footer }: { socials: SocialProps; footer: ReactNode }) {
  return <>
    <header className="container station-page__hero station-contacts__hero">
      <Heading first="Наши" script="контакты" level={1} />
      <div className="station-contacts__art" aria-hidden="true"><img src={asset('station-contact-art.png')} alt="" /></div>
    </header>
    <ContactsGroup group={contactGroups[0]} socials={socials} />
    <div className="station-page__tail ocean-gradient">
      <ContactsGroup group={contactGroups[1]} socials={socials} />
      {footer}
    </div>
  </>;
}

function About({ socials, footer }: { socials: SocialProps; footer: ReactNode }) {
  const copy = usePrototypeCopy();
  const [expanded, setExpanded] = useState(false);
  return <>
    <header className="container station-page__hero"><Heading first="О радиостанции" script="Риф Fm" level={1} /></header>
    <section className="container station-page__section about__grid station-about__intro">
      <div className="about__left">
        <h2 className="station-page__heading">РифFM — на волне твоего настроения</h2>
        <img className="about__art" src={asset('about-art.png')} width="920" height="520" alt="" />
      </div>
      <div className="about__copy">
        {aboutIntro.map(paragraph => <p key={paragraph}>{copy(paragraph)}</p>)}
        <p className="station-about__mobile-slogan">{copy('РифFM — на волне моего сердца.')}</p>
        <div id="station-about-more" className="station-about__extra" hidden={!expanded}>
          {aboutMore.map(paragraph => <p key={paragraph}>{copy(paragraph)}</p>)}
        </div>
        <Button variant="tertiary" iconRight="chevron-down" type="button" aria-expanded={expanded} aria-controls="station-about-more"
          onClick={() => setExpanded(!expanded)}>{expanded ? 'Свернуть' : 'Подробнее'}</Button>
      </div>
    </section>
    <div className="station-about__interlude">
      <div className="container">
        <p>Мы верим, что <em><PrototypeScript text="Песня" tint /></em> заслуживает<br />
          <em><PrototypeScript text="уважения." tint /></em></p>
        <p>И <em><PrototypeScript text="Человек" tint /></em>, который её слушает<br />
          <em><PrototypeScript text="тоже." tint /></em></p>
      </div>
    </div>
    <section className="container station-page__section">
      <Heading first="Какую музыку" script="выбираем" />
      <ol className="station-about__choices" role="list">
        {musicChoices.map(([title, description], index) => <li key={title}>
          <span className="station-about__number" aria-hidden="true"><PrototypeScript text={String(index + 1).padStart(2, '0')} tint /></span>
          <h3>{title}</h3><p>{description}</p>
        </li>)}
      </ol>
    </section>
    <section className="container station-page__section station-about__topics">
      <Heading first="В нашем" script="эфире" />
      <p>Со временем вокруг произведений складывается целый мир: новые прочтения и исполнения, воспоминания, личные истории. Об этих связях мы и говорим в эфире.</p>
      <ul role="list">{topics.map(topic => <li key={topic}>{topic}</li>)}</ul>
      <img className="about__birds" src={asset('seagulls.png')} width="230" height="174" alt="" loading="lazy" />
    </section>
    <section className="container station-page__section">
      <Heading first="Лица" script="Риф Fm" />
      <div className="music-shelf catalog-grid station-about__team-catalog" data-catalog-type={guestSection.id}
        data-desktop-columns={guestSection.desktopColumns}>
        {team.map(({ title, image, role, description }) => <MusicCard key={title}
          item={{ type: 'guest', title, image }} subtitle={role} description={description} />)}
      </div>
    </section>
    <div className="station-page__tail ocean-gradient">
      <section className="container station-page__section">
        <Heading first="Где нас" script="слушать" />
        <div className="contact-grid station-about__listen">
          <article className="contact-card station-about__frequency">
            <div><p className="station-about__slogan"><PrototypeScript text="На волне" tint /></p>
              <strong><PrototypeScript text="95,2 Fm" fallback={<>95,2 <em>FM</em></>} tint /></strong></div>
            <div className="station-about__waves" aria-hidden="true">
              <img src={asset('station-frequency-wave-1.svg')} alt="" />
              <img src={asset('station-frequency-wave-2.svg')} alt="" />
            </div>
            <p>В дороге и дома, в компании и наедине с собой 24 часа в сутки 7 дней в неделю.</p>
          </article>
          <article className="contact-card">
            <div className="contact-card__text"><h3>На сайте</h3><p>Эфир без перерывов прямо в браузере, с любого устройства.</p></div>
            <a className="button button--secondary button--m" href="#air"><Icon name="tab-broadcast" />Слушать эфир</a>
          </article>
          <article className="contact-card">
            <div className="contact-card__text"><h3>Видео из студии</h3><p>Трансляции эфира и записи концертов в наших социальных сетях.</p></div>
            <Socials all {...socials} />
          </article>
        </div>
      </section>
      {footer}
    </div>
  </>;
}

export function StationPage({ page, footer, socials }: { page: StationPageId; footer: ReactNode; socials: SocialProps }) {
  return <main className={`station-page station-page--${page}`} id="station-content" tabIndex={-1}>
    {page === 'schedule' && <div className="ocean-gradient"><StationSchedule />{footer}</div>}
    {page === 'contacts' && <Contacts socials={socials} footer={footer} />}
    {page === 'about' && <About socials={socials} footer={footer} />}
  </main>;
}
