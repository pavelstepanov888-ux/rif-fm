import { useState } from 'react';
import { asset } from '../assets';
import { updatedProgramCovers } from '../music/data';
import { Button, Heading } from './ui';

const schedule = [
  { id: 'news', time: '06:00 – 07:00', title: 'Новости', host: 'Анна Смирнова', cover: updatedProgramCovers.news,
    description: 'Главное за ночь и утро: город, погода, дороги и культура за десять минут, остальное время музыка.' },
  { id: 'routes', time: '07:00 – 09:00', title: 'Маршруты московские', host: 'Евгений Петров', cover: updatedProgramCovers.news,
    description: 'Куда пойти в Москве на этой неделе: прогулки, выставки и места, о которых знают не все.' },
  { id: 'song', time: '10:00 – 12:00', title: 'История одной песни', host: 'Игорь Федоров', guest: 'Михаил Александров', cover: updatedProgramCovers.story,
    description: 'Как появилась песня, кто спел её первым и почему она до сих пор трогает. Ведущий и гость разбирают одну композицию от первой ноты до последней.' },
  { id: 'horoscope', time: '12:00 – 12:30', title: 'Гороскоп', cover: updatedProgramCovers.horoscope,
    description: 'Что звёзды говорят о неделе для каждого знака: коротко, без страшилок и с хорошей музыкой между прогнозами.' },
  { id: 'gallery', time: '12:30 – 14:00', title: 'Галерея', host: 'Марина Васильева', cover: updatedProgramCovers.poetry,
    description: 'Художники, выставки и музеи: о чём сейчас говорят в мире искусства и что стоит увидеть своими глазами.' },
  { id: 'calendar', time: '14:00 – 16:00', title: 'Лист календаря', cover: updatedProgramCovers.calendar,
    description: 'Что произошло в этот день в истории музыки: дни рождения, премьеры и записи, которые изменили всё.' },
  { id: 'poetry', time: '16:00 – 17:30', title: 'Стихи на каждый день', host: 'Игорь Федоров', cover: updatedProgramCovers.poetry,
    description: 'Стихи, которые читают вслух ведущие и слушатели, и песни, написанные на эти строки.' },
];

const dateFormat = new Intl.DateTimeFormat('ru-RU', { weekday: 'short', day: 'numeric', month: 'short', timeZone: 'UTC' });
const today = 0;

function scheduleDate(offset: number) {
  const date = new Date(Date.UTC(2026, 9, 15 + offset));
  const label = dateFormat.format(date);
  if (offset === today) return label.replace(/^.*?,/u, 'Сегодня,');
  if (offset === 1) return label.replace(/^.*?,/u, 'Завтра,');
  return label.charAt(0).toUpperCase() + label.slice(1);
}

export function StationSchedule() {
  const [firstDate, setFirstDate] = useState(today);
  const [selectedDate, setSelectedDate] = useState(today);
  const days = Array.from({ length: 7 }, (_, index) => firstDate + index);
  const moveDates = (direction: number) => {
    const start = firstDate + direction * days.length;
    setFirstDate(start);
    setSelectedDate(start);
  };

  return <>
    <header className="container station-page__hero"><Heading first="Расписание" script="эфира" level={1} /></header>
    <section className="container station-page__section station-schedule" aria-label="Расписание эфира">
      <div className="station-schedule__picker">
        <Button className="station-schedule__previous" icon="chevron-right" iconOnly variant="tertiary" type="button"
          aria-label="Предыдущие даты" onClick={() => moveDates(-1)} />
        <div className="directions--switcher station-schedule__days" role="group" aria-label="Дата эфира">
          {days.map(day => <button className="direction-tile" type="button" key={day} aria-pressed={day === selectedDate}
            onClick={() => setSelectedDate(day)}><span className="direction-label"><strong>{scheduleDate(day)}</strong></span></button>)}
        </div>
        <Button icon="chevron-right" iconOnly variant="tertiary" type="button"
          aria-label="Следующие даты" onClick={() => moveDates(1)} />
      </div>
      {selectedDate === today ? <ul className="station-schedule__list" role="list">
        {schedule.map((item, index) => <li key={item.id} className="station-schedule__item" data-state={index < 2 ? 'past' : index === 2 ? 'live' : undefined}>
          <div className="station-schedule__time"><strong>{item.time}</strong>
            {index === 2 && <><span className="station-schedule__progress" aria-hidden="true" /><span>Сейчас в эфире</span></>}
          </div>
          <div className="station-schedule__info">
            <h2>{item.title}</h2>
            {item.host && <div className="station-schedule__people">
              <div className="station-schedule__avatars">
                <img src={asset('host.png')} alt="" width="40" height="40" />
                {item.guest && <img src={asset('station-team-portrait.png')} alt="" width="40" height="40" />}
              </div>
              <div className="station-schedule__names"><strong>{item.host}</strong>{item.guest && <p>В гостях: {item.guest}</p>}</div>
            </div>}
            <p>{item.description}</p>
          </div>
          <img className="station-schedule__cover" src={asset(item.cover)} width="160" height="160" alt="" />
        </li>)}
      </ul> : <p className="station-schedule__empty" role="status">Расписание на эту дату пока не опубликовано.</p>}
    </section>
  </>;
}
