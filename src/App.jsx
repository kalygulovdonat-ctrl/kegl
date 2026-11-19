// КЕГЛЬ — фестиваль шрифтов и движения. Сайт собран на компонентах fancy (github.com/danielpetho/fancy, MIT).
import { useEffect, useRef, useState } from 'react'
import { MotionConfig } from 'motion/react'
import VerticalCutReveal from '@/fancy/components/text/vertical-cut-reveal'
import TextRotate from '@/fancy/components/text/text-rotate'
import ScrambleHover from '@/fancy/components/text/scramble-hover'
import VariableFontCursorProximity from '@/fancy/components/text/variable-font-cursor-proximity'
import LetterSwapForward from '@/fancy/components/text/letter-swap-forward-anim'
import CenterUnderline from '@/fancy/components/text/underline-center'
import NumberTicker from '@/fancy/components/text/basic-number-ticker'
import SimpleMarquee from '@/fancy/components/blocks/simple-marquee'
import StackingCards, { StackingCardItem } from '@/fancy/components/blocks/stacking-cards'
import Floating, { FloatingElement } from '@/fancy/components/image/parallax-floating'
import Gravity, { MatterBody } from '@/fancy/components/physics/gravity'

/* ---------- данные (заглушки: фестиваль, спикеры и цены выдуманы) ---------- */
const GLYPHS = [
  { ch: 'Ж', bg: 'bg-cobalt', fg: 'text-paper', pos: 'top-[12%] left-[6%]', size: 'w-24 h-28 md:w-36 md:h-44 text-7xl md:text-9xl', depth: 0.6, rot: '-rotate-6' },
  { ch: '&', bg: 'bg-sun', fg: 'text-ink', pos: 'top-[8%] left-[38%]', size: 'w-16 h-16 md:w-24 md:h-24 text-5xl md:text-7xl', depth: 1.4, rot: 'rotate-3' },
  { ch: 'Ё', bg: 'bg-hot', fg: 'text-paper', pos: 'top-[14%] right-[8%]', size: 'w-24 h-28 md:w-40 md:h-48 text-7xl md:text-[9rem]', depth: 0.9, rot: 'rotate-6' },
  { ch: 'ы', bg: 'bg-rose', fg: 'text-ink', pos: 'bottom-[22%] left-[4%]', size: 'w-16 h-16 md:w-28 md:h-28 text-5xl md:text-8xl', depth: 2, rot: 'rotate-12' },
  { ch: '?', bg: 'bg-ink', fg: 'text-sun', pos: 'bottom-[18%] right-[5%]', size: 'w-16 h-20 md:w-28 md:h-32 text-6xl md:text-8xl', depth: 1.7, rot: '-rotate-12' },
  { ch: 'ф', bg: 'bg-moss', fg: 'text-paper', pos: 'top-[46%] right-[22%] hidden md:flex', size: 'w-20 h-24 text-7xl', depth: 0.4, rot: '-rotate-3' },
  { ch: 'Щ', bg: 'bg-paper border-2 border-ink', fg: 'text-ink', pos: 'top-[50%] left-[20%] hidden md:flex', size: 'w-16 h-20 text-6xl', depth: 2.4, rot: 'rotate-6' },
]
const TOPICS = ['Кернинг', 'Анимация букв', 'Вариативные шрифты', 'Кириллица', 'Ритм и сетка', 'Шрифт в интерфейсе', 'Леттеринг', 'Моушн-дизайн']
const SPEAKERS = [
  { name: 'Ася Литера', role: 'Шрифтовой дизайнер', talk: 'Как нарисовать «Ж», чтобы она не падала', day: 'Пт · 12:00', color: 'bg-cobalt text-paper' },
  { name: 'Тимур Гротеск', role: 'Моушн-дизайнер', talk: 'Буква за 12 кадров: анимация, которая читается', day: 'Пт · 16:30', color: 'bg-sun text-ink' },
  { name: 'Ника Засечка', role: 'Арт-директор', talk: 'Вариативный шрифт как голос бренда', day: 'Сб · 11:00', color: 'bg-hot text-paper' },
  { name: 'Лев Курсив', role: 'Разработчик интерфейсов', talk: 'Текст, который отвечает курсору: код и меру', day: 'Сб · 15:00', color: 'bg-moss text-paper' },
  { name: 'Ольга Капитель', role: 'Редактор', talk: 'Типографика длинного чтения на телефоне', day: 'Вс · 13:00', color: 'bg-rose text-ink' },
]
const PROGRAM = [
  { day: 'Пятница', date: '17 апреля', title: 'Буква', text: 'Рисуем, режем и собираем знаки. Мастерская кириллицы до вечера.' },
  { day: 'Суббота', date: '18 апреля', title: 'Движение', text: 'Анимация текста в интерфейсах, видео и на сцене. Ночной показ моушн-работ.' },
  { day: 'Воскресенье', date: '19 апреля', title: 'Голос', text: 'Шрифт и бренд, длинное чтение, разборы ваших работ на открытом микрофоне.' },
]
const TIERS = [
  { id: 'day', name: 'Один день', price: '3 500 ₽', note: 'Любой день на выбор' },
  { id: 'all', name: 'Три дня', price: '8 900 ₽', note: 'Все лекции, мастерская и ночной показ', main: true },
  { id: 'student', name: 'Студенческий', price: '4 900 ₽', note: 'Три дня по студенческому билету' },
]
const TAGS = [
  ['кернинг', 'bg-cobalt text-paper'], ['кириллица', 'bg-sun text-ink'], ['засечки', 'bg-hot text-paper'], ['гротеск', 'bg-transparent text-paper border-2 border-paper'],
  ['леттеринг', 'bg-rose text-ink'], ['ритм', 'bg-moss text-paper'], ['курсив', 'bg-paper text-ink border-2 border-ink'], ['анимация', 'bg-sun text-ink'],
  ['интерлиньяж', 'bg-cobalt text-paper'], ['кегль', 'bg-hot text-paper'],
]

/* ---------- запуск анимации, когда блок появился на экране ---------- */
function useInViewOnce(ref, cb, threshold = 0.35) {
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { cb(); io.disconnect() } }, { threshold })
    io.observe(el)
    return () => io.disconnect()
  }, [])
}

const scrollToId = (id) => (e) => {
  e.preventDefault()
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches
  document.getElementById(id)?.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' })
}

function Header() {
  return (
    <header className="fixed inset-x-0 top-0 z-40 flex items-center gap-6 px-[clamp(16px,4vw,56px)] py-4 bg-gradient-to-b from-paper via-paper/80 to-transparent">
      <a href="#hero" onClick={scrollToId('hero')} className="mr-auto text-2xl tracking-tight flex-display" aria-label="Кегль — наверх">
        Кегль<span className="text-hot">.</span>
      </a>
      <nav className="hidden md:flex gap-7 text-[15px]" aria-label="Основная навигация">
        {[['Спикеры', 'speakers'], ['Программа', 'program'], ['Билеты', 'tickets']].map(([t, id]) => (
          <a key={id} href={`#${id}`} onClick={scrollToId(id)} className="py-2">
            <CenterUnderline>{t}</CenterUnderline>
          </a>
        ))}
      </nav>
      <a href="#tickets" onClick={scrollToId('tickets')} className="rounded-full bg-ink text-paper px-5 h-11 inline-flex items-center text-sm font-medium hover:bg-hot transition-colors">
        <LetterSwapForward label="Купить билет" staggerFrom="first" />
      </a>
    </header>
  )
}

function Hero() {
  return (
    <section id="hero" className="relative min-h-[100svh] overflow-hidden flex items-center justify-center px-[clamp(16px,4vw,56px)] pt-24 pb-16">
      <Floating sensitivity={-0.6} easingFactor={0.06} className="pointer-events-none">
        {GLYPHS.map((g) => (
          <FloatingElement key={g.ch} depth={g.depth} className={g.pos}>
            <div className={`${g.bg} ${g.fg} ${g.size} ${g.rot} flex items-center justify-center rounded-2xl shadow-[0_20px_40px_-20px_rgba(0,0,0,.45)] flex-display leading-none select-none`} aria-hidden="true">
              {g.ch}
            </div>
          </FloatingElement>
        ))}
      </Floating>

      <div className="relative z-10 text-center max-w-5xl">
        <p className="mono text-ink/70 mb-6">Фестиваль шрифтов и движения · 17—19 апреля 2027</p>
        <h1 className="flex-display text-[clamp(40px,min(8vw,13vh),128px)] leading-[0.92] tracking-[-0.035em]">
          <VerticalCutReveal splitBy="characters" staggerDuration={0.025} staggerFrom="first" transition={{ type: 'spring', stiffness: 200, damping: 21 }} containerClassName="justify-center">
            Буквы, которые
          </VerticalCutReveal>
          <span className="sr-only">двигаются</span>
          <span className="flex justify-center mt-2" aria-hidden="true">
            <TextRotate
              texts={['двигаются', 'дышат', 'танцуют', 'спорят', 'читаются']}
              mainClassName="bg-hot text-paper px-[0.18em] pb-[0.06em] rounded-[0.18em] overflow-hidden justify-center"
              staggerFrom="last"
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '-120%' }}
              staggerDuration={0.025}
              splitLevelClassName="overflow-hidden pb-[0.06em]"
              transition={{ type: 'spring', damping: 30, stiffness: 400 }}
              rotationInterval={2200}
            />
          </span>
        </h1>
        <p className="mt-8 text-[clamp(16px,1.4vw,20px)] text-ink/75 max-w-xl mx-auto">
          Три дня про кириллицу, анимацию текста и вариативные шрифты. Наведите курсор на крупные слова — они отвечают.
        </p>
        <div className="mt-9 flex flex-wrap gap-4 justify-center">
          <a href="#tickets" onClick={scrollToId('tickets')} className="rounded-full bg-ink text-paper h-14 px-7 inline-flex items-center font-medium hover:bg-hot transition-colors">
            <LetterSwapForward label="Взять билет" staggerFrom="center" />
          </a>
          <a href="#program" onClick={scrollToId('program')} className="rounded-full border-2 border-ink h-14 px-7 inline-flex items-center font-medium hover:bg-ink hover:text-paper transition-colors">
            Смотреть программу
          </a>
        </div>
      </div>
    </section>
  )
}

function Ribbon() {
  return (
    <div className="relative z-10 -rotate-2 bg-ink text-paper py-4 my-6 overflow-hidden" aria-hidden="true">
      <SimpleMarquee baseVelocity={6} repeat={4} useScrollVelocity scrollAwareDirection slowdownOnHover className="w-full">
        {TOPICS.map((t, i) => (
          <span key={t} className="flex-display text-[clamp(26px,3.6vw,52px)] tracking-tight px-6 flex items-center gap-6 whitespace-nowrap">
            {t}<span className={['text-hot', 'text-sun', 'text-rose', 'text-moss'][i % 4]}>✳</span>
          </span>
        ))}
      </SimpleMarquee>
    </div>
  )
}

function Playground() {
  const ref = useRef(null)
  return (
    <section ref={ref} className="relative px-[clamp(16px,4vw,56px)] py-[clamp(80px,12vw,160px)] text-center cursor-crosshair select-none">
      <p className="mono text-ink/70 mb-8">01 · Шрифт отвечает — поводите курсором или пальцем</p>
      {['ПОДВИНЬТЕ', 'КУРСОР'].map((w) => (
        <VariableFontCursorProximity
          key={w}
          as="div"
          containerRef={ref}
          radius={220}
          falloff="gaussian"
          fromFontVariationSettings="'wght' 120, 'wdth' 40, 'opsz' 144"
          toFontVariationSettings="'wght' 1000, 'wdth' 151, 'opsz' 144"
          className="font-flex leading-[0.9] tracking-[-0.03em] text-[clamp(48px,12.5vw,210px)] block"
        >
          {w}
        </VariableFontCursorProximity>
      ))}
      <p className="mt-8 max-w-lg mx-auto text-ink/70">Это вариативный шрифт: у каждой буквы плавно меняются насыщенность и ширина. Такой приём на фестивале разбирают в субботу.</p>
    </section>
  )
}

function Numbers() {
  const box = useRef(null)
  const refs = [useRef(null), useRef(null), useRef(null), useRef(null)]
  useInViewOnce(box, () => refs.forEach((r) => r.current?.startAnimation()))
  const items = [[3, 'дня'], [24, 'спикера'], [12, 'мастерских'], [1200, 'участников']]
  return (
    <section ref={box} className="px-[clamp(16px,4vw,56px)] pb-[clamp(60px,9vw,120px)]">
      <ul className="grid grid-cols-2 md:grid-cols-4 border-t-2 border-ink">
        {items.map(([n, label], i) => (
          <li key={label} className={`py-6 pr-4 ${i ? 'md:border-l-2 md:pl-6' : ''} ${i % 2 ? 'border-l-2 pl-4 md:pl-6' : ''} border-ink`}>
            <NumberTicker ref={refs[i]} from={0} target={n} autoStart={false} transition={{ duration: 1.6, ease: [0.16, 1, 0.3, 1] }} className="flex-display text-[clamp(44px,6vw,92px)] leading-none tabular-nums block" />
            <span className="mono text-ink/70 mt-2 block">{label}</span>
          </li>
        ))}
      </ul>
    </section>
  )
}

function Speakers() {
  return (
    <section id="speakers" className="px-[clamp(16px,4vw,56px)]">
      <header className="mb-10 max-w-3xl">
        <p className="mono text-ink/70 mb-4">02 · Спикеры</p>
        <h2 className="flex-display text-[clamp(36px,6vw,96px)] leading-[0.95] tracking-[-0.03em]">Пять голосов из двадцати четырёх</h2>
        <p className="mt-4 text-ink/70">Наведите на имя — буквы перемешаются. Остальной список объявим в феврале.</p>
      </header>
      <StackingCards totalCards={SPEAKERS.length} scaleMultiplier={0.04} className="relative">
        {SPEAKERS.map((s, i) => (
          <StackingCardItem key={s.name} index={i} topPosition={`${76 + i * 14}px`} className="h-[78vh] md:h-[72vh]">
            <article className={`${s.color} h-[88%] rounded-[28px] p-[clamp(22px,4vw,56px)] flex flex-col justify-between shadow-[0_-20px_50px_-30px_rgba(0,0,0,.5)]`}>
              <div className="flex justify-between items-start gap-4">
                <span className="mono opacity-80">{String(i + 1).padStart(2, '0')} / {String(SPEAKERS.length).padStart(2, '0')}</span>
                <span className="mono opacity-80 text-right">{s.day}</span>
              </div>
              <div>
                <p className="mono opacity-80 mb-3">{s.role}</p>
                <h3 className="flex-display text-[clamp(44px,8.4vw,140px)] leading-[0.9] tracking-[-0.035em]">
                  <ScrambleHover text={s.name} scrambleSpeed={40} maxIterations={8} sequential revealDirection="start" useOriginalCharsOnly={false} characters="абвгдежзийклмнопрстуфхцчшщъыьэюяАБВГДЕЖЗИКЛМНОПРСТУФ" />
                </h3>
                <p className="mt-5 text-[clamp(18px,2vw,28px)] max-w-2xl leading-snug">«{s.talk}»</p>
              </div>
            </article>
          </StackingCardItem>
        ))}
      </StackingCards>
    </section>
  )
}

function Program() {
  return (
    <section id="program" className="px-[clamp(16px,4vw,56px)] py-[clamp(80px,11vw,150px)]">
      <p className="mono text-ink/70 mb-4">03 · Программа</p>
      <h2 className="flex-display text-[clamp(36px,6vw,96px)] leading-[0.95] tracking-[-0.03em] mb-10">Три дня — три слова</h2>
      <ol className="border-t-2 border-ink">
        {PROGRAM.map((p, i) => (
          <li key={p.day} className="group grid md:grid-cols-[220px_1fr_1.2fr] gap-2 md:gap-8 items-baseline py-7 border-b-2 border-ink">
            <p className="mono text-ink/70">{p.day} · {p.date}</p>
            <h3 className="flex-display text-[clamp(48px,7vw,112px)] leading-[0.9] tracking-[-0.04em] transition-colors group-hover:text-hot">
              <LetterSwapForward label={p.title} staggerFrom="first" reverse={i % 2 === 1} />
            </h3>
            <p className="text-[17px] text-ink/75 max-w-md">{p.text}</p>
          </li>
        ))}
      </ol>
    </section>
  )
}

function Tickets() {
  const [pick, setPick] = useState('all')
  const [note, setNote] = useState('')
  return (
    <section id="tickets" className="px-[clamp(16px,4vw,56px)] pb-[clamp(80px,11vw,150px)]">
      <p className="mono text-ink/70 mb-4">04 · Билеты</p>
      <h2 className="flex-display text-[clamp(36px,6vw,96px)] leading-[0.95] tracking-[-0.03em] mb-10">Выберите свой <span className="text-hot">кегль</span></h2>
      <div className="grid md:grid-cols-3 gap-4" role="radiogroup" aria-label="Тип билета">
        {TIERS.map((t) => {
          const on = pick === t.id
          return (
            <button key={t.id} type="button" role="radio" aria-checked={on} onClick={() => { setPick(t.id); setNote('') }}
              className={`text-left rounded-[24px] p-7 border-2 transition-all duration-300 ${on ? 'bg-ink text-paper border-ink -translate-y-1' : 'border-ink hover:-translate-y-1'} ${t.main && !on ? 'bg-sun' : ''}`}>
              <p className="mono opacity-75">{t.main ? 'Берут чаще всего' : 'Билет'}</p>
              <p className="flex-display text-4xl mt-3 tracking-tight">{t.name}</p>
              <p className="flex-display text-[clamp(40px,4.4vw,64px)] leading-none mt-6 tracking-tight">{t.price}</p>
              <p className="mt-4 opacity-75">{t.note}</p>
            </button>
          )
        })}
      </div>
      <div className="mt-6 flex flex-wrap items-center gap-5">
        <button type="button" onClick={() => setNote(`«${TIERS.find((t) => t.id === pick).name}» — выбран. Это демо: оплата не подключена.`)}
          className="rounded-full bg-hot text-paper h-14 px-8 inline-flex items-center font-medium hover:bg-ink transition-colors">
          <LetterSwapForward label="Перейти к оплате" staggerFrom="center" />
        </button>
        <p className="mono text-hot min-h-[1.5em]" role="status" aria-live="polite">{note}</p>
      </div>
    </section>
  )
}

function Footer() {
  const zone = useRef(null)
  const [mobile] = useState(() => matchMedia('(max-width: 760px)').matches)
  const [go, setGo] = useState(false) // физика создаётся, когда подвал появился на экране — теги падают у зрителя на глазах
  useInViewOnce(zone, () => setGo(true), 0.3)
  const tags = mobile ? TAGS.slice(0, 7) : TAGS
  return (
    <footer className="bg-ink text-paper rounded-t-[32px] overflow-hidden">
      <div className="px-[clamp(16px,4vw,56px)] pt-[clamp(60px,9vw,120px)]">
        <h2 className="flex-display text-[clamp(40px,8vw,132px)] leading-[0.92] tracking-[-0.04em]">До встречи<br />в <span className="text-hot">апреле</span></h2>
        <p className="mt-6 text-paper/70 max-w-md">Теги внизу можно хватать и бросать мышкой. На телефоне они просто падают.</p>
      </div>
      <div ref={zone} className="relative h-[52vh] min-h-[340px] mt-6">
        {go && <Gravity gravity={{ x: 0, y: 1 }} className="w-full h-full" grabCursor>
          {tags.map(([t, cls], i) => (
            <MatterBody key={t} matterBodyOptions={{ friction: 0.5, restitution: 0.25 }} x={`${10 + ((i * 37) % 80)}%`} y={`${6 + (i % 4) * 9}%`} angle={(i % 2 ? 1 : -1) * 0.2}>
              <div className={`${cls} rounded-full px-[clamp(16px,2vw,30px)] py-[clamp(8px,1vw,14px)] text-[clamp(18px,2.4vw,36px)] flex-display tracking-tight select-none whitespace-nowrap`}>{t}</div>
            </MatterBody>
          ))}
        </Gravity>}
      </div>
      <div className="px-[clamp(16px,4vw,56px)] py-6 border-t border-paper/15 flex flex-wrap gap-x-8 gap-y-2 justify-between mono text-paper/60">
        <span>© 2027 Кегль · фестиваль выдуман для портфолио</span>
        <span>Анимации — <a className="underline underline-offset-4 hover:text-paper" href="https://github.com/danielpetho/fancy" target="_blank" rel="noopener">fancy</a>, MIT</span>
      </div>
    </footer>
  )
}

export default function App() {
  useEffect(() => { if ('scrollRestoration' in history) history.scrollRestoration = 'manual'; scrollTo(0, 0) }, [])
  return (
    <MotionConfig reducedMotion="user">
      <a className="skip" href="#program">Перейти к программе</a>
      <Header />
      <main>
        <Hero />
        <Ribbon />
        <Playground />
        <Numbers />
        <Speakers />
        <Program />
        <Tickets />
      </main>
      <Footer />
    </MotionConfig>
  )
}
