import { useEffect, useState, type ReactNode } from "react";
import { EditablePhoto, ModeSwitch, PhotoProvider } from "./photos";

type Scrap = {
  id: string;
  eyebrow: string;
  title: string;
  subtitle: string;
  prompt: string;
  className: string;
  tape: string;
};

const scraps: Scrap[] = [
  {
    id: "story",
    eyebrow: "01",
    title: "My story",
    subtitle: "Mi historia",
    prompt:
      "Escribe aquí los momentos, lugares y recuerdos que forman parte de tu historia.",
    className: "scrap-story",
    tape: "tape-pink",
  },
  {
    id: "education",
    eyebrow: "02",
    title: "My education",
    subtitle: "Mi formación",
    prompt:
      "Añade aquí tus estudios, aprendizajes favoritos y experiencias que te han formado.",
    className: "scrap-education",
    tape: "tape-check",
  },
  {
    id: "career",
    eyebrow: "03",
    title: "My career",
    subtitle: "Mi experiencia profesional",
    prompt:
      "Cuenta aquí tu recorrido profesional, proyectos y experiencias importantes.",
    className: "scrap-career",
    tape: "tape-blue",
  },
  {
    id: "people",
    eyebrow: "04",
    title: "My people",
    subtitle: "Mi familia y amigos",
    prompt:
      "Reserva este espacio para las personas especiales, fotografías y recuerdos compartidos.",
    className: "scrap-people",
    tape: "tape-floral",
  },
  {
    id: "love",
    eyebrow: "05",
    title: "Things I love",
    subtitle: "Mis hobbies",
    prompt:
      "Escribe aquí las pequeñas cosas, pasatiempos y planes que te hacen feliz.",
    className: "scrap-love",
    tape: "tape-yellow",
  },
  {
    id: "dreams",
    eyebrow: "06",
    title: "My dreams",
    subtitle: "Mis metas y valores",
    prompt:
      "Añade aquí tus sueños, metas y los valores que quieres llevar contigo.",
    className: "scrap-dreams",
    tape: "tape-green",
  },
];

function MagazineTitle() {
  const letters = "ALLABOUTME!".split("");
  const colors = ["coral", "cream", "blue", "rose", "mint", "plum"];

  return (
    <h1 className="magazine-title" aria-label="All about me!">
      {letters.map((letter, index) => (
        <span
          className={`letter letter-${colors[index % colors.length]}`}
          key={`${letter}-${index}`}
        >
          {letter}
        </span>
      ))}
    </h1>
  );
}

function Polaroid({
  photoId,
  className,
  label,
  small = false,
}: {
  photoId: string;
  className: string;
  label: string;
  small?: boolean;
}) {
  const caption = small ? "un recuerdo" : "mi foto favorita";
  return (
    <div className={`polaroid ${className} ${small ? "polaroid-small" : ""}`}>
      <EditablePhoto id={photoId} label={label} alt={caption} />
      <p>{caption}</p>
    </div>
  );
}

function ScrapButton({
  scrap,
  onOpen,
}: {
  scrap: Scrap;
  onOpen: (scrap: Scrap) => void;
}) {
  return (
    <button
      className={`scrap ${scrap.className}`}
      type="button"
      onClick={() => onOpen(scrap)}
      aria-label={`Abrir ${scrap.title}: ${scrap.subtitle}`}
    >
      <span className={`scrap-tape ${scrap.tape}`} aria-hidden="true" />
      <span className="scrap-number">{scrap.eyebrow}</span>
      <strong>{scrap.title}</strong>
      <span className="scrap-subtitle">{scrap.subtitle}</span>
    </button>
  );
}

function PaperFlower({ className }: { className: string }) {
  return (
    <div className={`flower ${className}`} aria-hidden="true">
      <i />
      <i />
      <i />
      <i />
      <b />
    </div>
  );
}

function StoryLetter({ onClose }: { onClose: () => void }) {
  const words = ["Curiosa", "Creativa", "Perseverante", "Proactiva"];

  return (
    <div className="letter-stage">
      <span className="env-part envelope-back" aria-hidden="true" />
      <span className="env-part envelope-flap" aria-hidden="true" />
      <span className="env-part envelope-pocket" aria-hidden="true" />
      <span className="envelope-seal" aria-hidden="true">
        ♥
      </span>

      <article
        className="story-letter"
        role="dialog"
        aria-modal="true"
        aria-labelledby="note-title"
      >
        <button className="letter-close" type="button" onClick={onClose} autoFocus>
          cerrar <span aria-hidden="true">×</span>
        </button>
        <span className="letter-tape" aria-hidden="true" />

        <div className="letter-sheet">
          <div className="letter-body">
            <p className="letter-kicker">01 · my story</p>
            <h2 id="note-title" className="letter-title">
              ¡Hola, soy Sofi!
            </h2>
            <ul className="letter-facts">
              <li>
                <span>Fecha de nacimiento:</span> 21 de diciembre de 2004
              </li>
              <li>
                <span>Edad:</span> 21 años
              </li>
              <li>
                <span>Residencia:</span> Guadalupe, Nuevo León, México
              </li>
            </ul>
            <p>
              Me considero una persona curiosa, creativa y perseverante. Me
              encanta aprender cosas nuevas, descubrir diferentes maneras de
              resolver problemas y transformar mis ideas en proyectos.
            </p>
            <p>
              Disfruto salir de mi zona de confort, retarme a mí misma y
              encontrar oportunidades para seguir creciendo, tanto personal como
              profesionalmente.
            </p>
            <p className="letter-quote">
              “Siempre hay algo nuevo por aprender y algo bonito por crear”
            </p>
          </div>

          <div className="letter-side">
            <div className="polaroid letter-photo">
              <EditablePhoto
                id="story-sofi"
                alt="Sofi en un evento, con saco color crema"
                label="COLOCA TU FOTO AQUÍ"
              />
              <p>esta soy yo</p>
            </div>

            <div className="birthday-tag">
              <span>mi cumple</span>
              <strong>21 · 12 · 2004</strong>
            </div>

            <ul className="word-scraps" aria-label="Cómo me describo">
              {words.map((word, index) => (
                <li className={`word-scrap word-scrap-${index + 1}`} key={word}>
                  {word}
                </li>
              ))}
            </ul>
          </div>
        </div>

        <span className="paper-star letter-star-a" aria-hidden="true" />
        <span className="paper-star letter-star-b" aria-hidden="true" />
        <span className="paper-star letter-star-c" aria-hidden="true" />
        <PaperFlower className="letter-flower-a" />
        <PaperFlower className="letter-flower-b" />
      </article>
    </div>
  );
}

function HandArrow({ className, d }: { className: string; d: string }) {
  return (
    <svg className={`hand-arrow ${className}`} viewBox="0 0 100 60" aria-hidden="true">
      <path className="hand-arrow-line" d={d} />
    </svg>
  );
}

function EducationNotebook({ onClose }: { onClose: () => void }) {
  const diplomas = [
    "Calidad Total",
    "Logística en la Cadena de Suministro",
    "Automatización de Sistemas de Manufactura",
  ];

  return (
    <article
      className="notebook-page"
      role="dialog"
      aria-modal="true"
      aria-labelledby="note-title"
    >
      <div className="notebook-holes" aria-hidden="true">
        {Array.from({ length: 9 }, (_, index) => (
          <span key={index} />
        ))}
      </div>
      <button className="letter-close notebook-close" type="button" onClick={onClose} autoFocus>
        cerrar <span aria-hidden="true">×</span>
      </button>

      <header className="notebook-header">
        <p className="letter-kicker">02 · mis apuntes</p>
        <h2 id="note-title" className="notebook-title">
          My education
        </h2>
        <ol className="evolution" aria-label="Mi evolución">
          <li>ingeniería</li>
          <li aria-hidden="true">
            <HandArrow className="evolution-arrow" d="M4 34 C 28 14, 62 48, 90 26 M80 20 L91 26 L82 35" />
          </li>
          <li>análisis de datos</li>
          <li aria-hidden="true">
            <HandArrow className="evolution-arrow" d="M4 30 C 30 48, 58 10, 90 30 M79 24 L91 30 L80 38" />
          </li>
          <li>tecnología & UX</li>
        </ol>
      </header>

      <div className="notebook-columns">
        <section className="notebook-col">
          <h3>Formación académica</h3>
          <div className="degree-card">
            <strong>Ingeniería Industrial</strong>
            <p>
              Mi formación me permitió desarrollar una visión analítica y
              comprender cómo mejorar los procesos.
            </p>
          </div>

          <h3>Formación complementaria</h3>
          <ul className="diplomas">
            {diplomas.map((title, index) => (
              <li className={`diploma diploma-${index + 1}`} key={title}>
                <span className="diploma-label">certificado</span>
                <strong>{title}</strong>
                <span className="diploma-seal" aria-hidden="true" />
              </li>
            ))}
          </ul>
        </section>

        <HandArrow className="cross-arrow" d="M6 50 C 20 10, 60 4, 92 18 M80 10 L93 18 L83 28" />

        <section className="notebook-col">
          <h3>Descubriendo nuevas pasiones</h3>
          <p className="notebook-text">
            Durante mi desarrollo profesional descubrí mi interés por el
            análisis de datos, la programación y el diseño de experiencias de
            usuario (UX). Esto me motivó a seguir aprendiendo y obtener
            certificaciones en diferentes herramientas tecnológicas.
          </p>

          <h3>Certificaciones tecnológicas</h3>
          <ul className="tech-stickers">
            <li className="tech-sticker sticker-powerbi">
              <svg viewBox="0 0 64 64" aria-hidden="true">
                <rect x="10" y="30" width="12" height="26" rx="3" fill="#f2c811" />
                <rect x="26" y="18" width="12" height="38" rx="3" fill="#e2a90b" />
                <rect x="42" y="6" width="12" height="50" rx="3" fill="#b8860b" />
              </svg>
              <span>Power BI</span>
            </li>
            <li className="tech-sticker sticker-python">
              <svg viewBox="0 0 64 64" aria-hidden="true">
                <path
                  fill="#3776ab"
                  d="M31 4c-12 0-12 5-12 9v6h13v3H13c-6 0-10 5-10 12s4 12 10 12h5v-7c0-6 4-10 10-10h13c5 0 8-4 8-8V13c0-5-5-9-18-9z"
                />
                <path
                  fill="#ffd43b"
                  d="M33 60c12 0 12-5 12-9v-6H32v-3h19c6 0 10-5 10-12s-4-12-10-12h-5v7c0 6-4 10-10 10H23c-5 0-8 4-8 8v8c0 5 5 9 18 9z"
                />
                <circle cx="25" cy="11" r="2.3" fill="#fff" />
                <circle cx="39" cy="53" r="2.3" fill="#fff" />
              </svg>
              <span>Python</span>
            </li>
            <li className="tech-sticker sticker-sap">
              <svg viewBox="0 0 64 64" aria-hidden="true">
                <defs>
                  <linearGradient id="sap-blue" x1="0" x2="0" y1="0" y2="1">
                    <stop offset="0" stopColor="#1ab5f2" />
                    <stop offset="1" stopColor="#0a6ed1" />
                  </linearGradient>
                </defs>
                <path d="M4 16h56L36 48H4z" fill="url(#sap-blue)" />
                <text x="8" y="38" fill="#fff" fontFamily="Arial, sans-serif" fontSize="17" fontWeight="700">
                  SAP
                </text>
              </svg>
              <span>SAP</span>
            </li>
          </ul>
        </section>
      </div>

      <p className="notebook-quote">
        “Me gusta combinar la ingeniería, la tecnología y la creatividad”
      </p>
      <span className="paper-star notebook-star" aria-hidden="true" />
    </article>
  );
}

function CareerBoard({ onClose }: { onClose: () => void }) {
  const responsibilities = [
    "Desarrollo de proyectos de automatización",
    "Innovación y mejora de procesos",
    "Calidad y limpieza de datos",
    "Limpieza y optimización de la información del sistema ERP",
  ];

  return (
    <article
      className="career-board"
      role="dialog"
      aria-modal="true"
      aria-labelledby="note-title"
    >
      <button className="letter-close" type="button" onClick={onClose} autoFocus>
        cerrar <span aria-hidden="true">×</span>
      </button>

      <header className="career-header">
        <p className="letter-kicker">03 · mi camino profesional</p>
        <h2 id="note-title" className="career-title">
          My career
        </h2>
        <div className="career-badges">
          <span className="karcher-sticker" aria-label="Kärcher">
            KÄRCHER
          </span>
          <span className="area-tag">
            área: <strong>Sourcing</strong>
          </span>
        </div>
      </header>

      <div className="career-timeline" aria-label="Mi evolución en Kärcher">
        <svg viewBox="0 0 300 60" preserveAspectRatio="none" aria-hidden="true">
          <path
            className="timeline-line"
            d="M10 32 C 50 18, 90 44, 150 30 S 240 16, 288 30 M278 22 L290 30 L279 39"
          />
        </svg>
        <ol>
          <li>
            <span className="timeline-dot" aria-hidden="true" />
            <em>año 1</em>
            <strong>Practicante de Gobernanza</strong>
          </li>
          <li>
            <span className="timeline-dot" aria-hidden="true" />
            <em>años 2 y 3</em>
            <strong>Colaboradora de planta</strong>
          </li>
          <li>
            <span className="timeline-dot timeline-dot-now" aria-hidden="true" />
            <em>hoy</em>
            <strong>Analista ✦</strong>
          </li>
        </ol>
      </div>

      <div className="years-badge">
        <strong>3</strong>
        <span>años de experiencia</span>
      </div>

      <div className="sticky-note story-note">
        <h3>Mi historia profesional</h3>
        <p>
          Comencé como practicante de Gobernanza en el área de Sourcing, donde
          descubrí mi interés por la mejora de procesos y la gestión de datos.
        </p>
      </div>

      <div className="duties-paper">
        <h3>Mis principales responsabilidades</h3>
        <ul>
          {responsibilities.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      </div>

      <HandArrow
        className="career-arrow arrow-to-project"
        d="M6 12 C 30 4, 64 14, 88 40 M76 38 L89 41 L88 28"
      />

      <section className="project-clip" aria-labelledby="project-title">
        <span className="project-ribbon">★ mi proyecto favorito</span>
        <div className="polaroid project-shot">
          <EditablePhoto
            id="career-control-center"
            baseClass="project-slot"
            label="AÑADE UNA CAPTURA DEL PROYECTO"
            fallbackSrc="/images/control-center.png"
            defaultFrame={{ x: 0, y: 0, zoom: 1 }}
            alt="Menú principal de Governance Control Center con accesos a Bots, Sourcing Dashboard, Reports y más"
          />
          <p>Control Center</p>
        </div>
        <h3 id="project-title">El proyecto del que más orgullosa me siento</h3>
        <p>
          Este proyecto marcó un antes y un después en la manera de realizar
          los procesos cotidianos del área, demostrando cómo la tecnología
          puede transformar nuestras actividades diarias.
        </p>
      </section>

      <div className="sticky-note enjoy-note">
        <h3>Lo que más disfruto</h3>
        <p>
          Me encanta ingeniar cosas nuevas, encontrar diferentes maneras de
          resolver problemas y convertir mis ideas en soluciones.
        </p>
      </div>

      <HandArrow
        className="career-arrow arrow-to-next"
        d="M50 4 C 30 18, 70 30, 48 52 M38 44 L48 53 L56 42"
      />

      <div className="sticky-note next-note">
        <h3>Mi siguiente capítulo</h3>
        <p>
          Me gustaría continuar explorando el área en la que me estoy
          desarrollando desde diferentes perspectivas, conocer nuevas formas de
          trabajar y enfrentar retos que me permitan seguir creciendo.
        </p>
      </div>

      <span className="paper-star career-star" aria-hidden="true" />
      <PaperFlower className="career-flower" />
    </article>
  );
}

function AlbumPhoto({
  photoId,
  className,
  label,
  caption,
  src,
  alt,
}: {
  photoId: string;
  className: string;
  label: string;
  caption: string;
  src?: string;
  alt?: string;
}) {
  return (
    <figure className={`polaroid album-photo ${className}`}>
      <EditablePhoto id={photoId} label={label} alt={alt ?? caption} fallbackSrc={src} />
      <figcaption>{caption}</figcaption>
    </figure>
  );
}

function PeopleAlbum({ onClose }: { onClose: () => void }) {
  return (
    <article
      className="people-album"
      role="dialog"
      aria-modal="true"
      aria-labelledby="note-title"
    >
      <button className="letter-close" type="button" onClick={onClose} autoFocus>
        cerrar <span aria-hidden="true">×</span>
      </button>

      <header className="people-header">
        <p className="letter-kicker">04 · mi álbum</p>
        <h2 id="note-title" className="people-title">
          My people
        </h2>
      </header>

      <section className="album-family" aria-label="Mi familia">
        <AlbumPhoto
          photoId="people-familia"
          className="family-photo"
          label="COLOCA AQUÍ UNA FOTO FAMILIAR"
          caption="mamá, papá y yo"
        />
        <span className="photo-corner corner-tl" aria-hidden="true" />
        <span className="photo-corner corner-tr" aria-hidden="true" />
        <span className="photo-corner corner-bl" aria-hidden="true" />
        <span className="photo-corner corner-br" aria-hidden="true" />
        <div className="album-note family-note">
          <h3>mi familia</h3>
          <p>
            Mi familia es pequeña, está conformada por mi mamá y mi papá,
            quienes son una parte muy importante de mi vida.
          </p>
        </div>
      </section>

      <section className="album-friends" aria-label="Mis amigos">
        <AlbumPhoto
          photoId="people-nuevos-lugares"
          className="friend-photo friend-1"
          label="FOTO CON AMIGOS"
          caption="nuevos lugares"
          alt="Sofi frente a una montaña de franjas de colores"
        />
        <AlbumPhoto
          photoId="people-bonitos-recuerdos"
          className="friend-photo friend-2"
          label="FOTO CON AMIGOS"
          caption="bonitos recuerdos"
          alt="Sofi frente a la pirámide del Louvre en París"
        />
        <AlbumPhoto
          photoId="people-mis-amigos"
          className="friend-photo friend-3"
          label="FOTO CON AMIGOS"
          caption="mis amigos"
          alt="Selfie de Sofi con tres amigos en el espejo de una tienda"
        />
        <span className="metal-clip album-clip clip-a" aria-hidden="true" />
        <span className="metal-clip album-clip clip-b" aria-hidden="true" />
        <div className="album-note friends-note">
          <h3>mis amigos</h3>
          <p>
            Tengo un círculo pequeño de amigos, pero valoro mucho los momentos
            que compartimos. Disfruto salir con ellos, conocer lugares nuevos y
            crear bonitos recuerdos juntos.
          </p>
        </div>
      </section>

      <span className="paper-heart album-heart heart-a" aria-hidden="true" />
      <span className="paper-heart album-heart heart-b" aria-hidden="true" />
      <span className="paper-heart album-heart heart-c" aria-hidden="true" />
      <span className="scribble-heart album-scribble" aria-hidden="true" />
      <PaperFlower className="album-flower" />
    </article>
  );
}

const hobbyArt: Record<string, ReactNode> = {
  cine: (
    <svg viewBox="0 0 120 80" aria-hidden="true">
      <path d="M38 30h34l-5 46H43z" fill="#f4e8d5" />
      <path d="M44 30h6l-2 46h-5zM56 30h6v46h-6zM68 30h4l-5 46h-3z" fill="#a74350" />
      <g fill="#fff3c4" stroke="#e5bc66" strokeWidth="1.2">
        <circle cx="42" cy="27" r="6" />
        <circle cx="51" cy="22" r="7" />
        <circle cx="61" cy="24" r="7" />
        <circle cx="69" cy="28" r="5.5" />
        <circle cx="56" cy="16" r="5.5" />
      </g>
      <g transform="rotate(-14 94 46)">
        <rect x="78" y="34" width="34" height="22" rx="2" fill="#e5bc66" />
        <path d="M100 34v22" stroke="#a74350" strokeDasharray="2 2" />
        <text x="81" y="48" fontSize="7" fontFamily="Georgia, serif" fontWeight="700" fill="#a74350">
          ADMIT
        </text>
      </g>
    </svg>
  ),
  leer: (
    <svg viewBox="0 0 120 80" aria-hidden="true">
      <rect x="22" y="58" width="58" height="11" rx="2" fill="#a74350" />
      <rect x="27" y="47" width="50" height="11" rx="2" fill="#a8b9a0" />
      <rect x="20" y="36" width="54" height="11" rx="2" fill="#d995a5" />
      <path d="M28 41h30M32 52h26M30 63h36" stroke="#f4e8d5" strokeWidth="2" />
      <path d="M78 34c8-6 18-6 26 0v30c-8-5-18-5-26 0z" fill="#f4e8d5" stroke="#493831" strokeWidth="1.5" />
      <path d="M104 34c8-6 14-6 14-6v30s-6 0-14 6" fill="#fffaf0" stroke="#493831" strokeWidth="1.5" />
      <path d="M83 40h16M83 46h16M83 52h12M108 40h6M108 46h6" stroke="#d9c2b0" strokeWidth="1.4" />
    </svg>
  ),
  parques: (
    <svg viewBox="0 0 120 80" aria-hidden="true">
      <path d="M0 66c25-8 45-6 60-2s40 6 60-2v18H0z" fill="#a8b9a0" />
      <rect x="27" y="36" width="6" height="28" fill="#493831" />
      <circle cx="30" cy="30" r="17" fill="#97ab8f" />
      <circle cx="20" cy="36" r="10" fill="#b5c4ad" />
      <circle cx="41" cy="35" r="11" fill="#b5c4ad" />
      {[
        [66, 58, "#d995a5"],
        [82, 62, "#a74350"],
        [98, 56, "#e5bc66"],
        [110, 64, "#d995a5"],
      ].map(([x, y, color]) => (
        <g key={`${x}`} transform={`translate(${x} ${y})`}>
          <path d="M0 0v14" stroke="#7d9274" strokeWidth="1.6" />
          <circle cx="0" cy="-5" r="4" fill={color as string} />
          <circle cx="5" cy="0" r="4" fill={color as string} />
          <circle cx="-5" cy="0" r="4" fill={color as string} />
          <circle cx="0" cy="4" r="4" fill={color as string} />
          <circle cx="0" cy="0" r="2.6" fill="#e5bc66" />
        </g>
      ))}
    </svg>
  ),
  aire: (
    <svg viewBox="0 0 120 80" aria-hidden="true">
      <circle cx="94" cy="20" r="9" fill="#e5bc66" />
      <path d="M4 74l34-50 18 24 14-18 34 44z" fill="#a8b9a0" />
      <path d="M38 24l-9 13 6-2 4 4 4-5 5 4z" fill="#fffaf0" />
      <path d="M70 30l-6 9 5-1 3 3 4-3z" fill="#fffaf0" />
      {[18, 30, 96, 108].map((x) => (
        <path key={x} d={`M${x} 76l7-18 7 18z`} fill="#7d9274" />
      ))}
    </svg>
  ),
  bailar: (
    <svg viewBox="0 0 120 80" aria-hidden="true">
      <path d="M60 0v14" stroke="#493831" strokeWidth="1.5" />
      <circle cx="60" cy="40" r="26" fill="#d9d4cf" />
      <clipPath id="disco-clip">
        <circle cx="60" cy="40" r="26" />
      </clipPath>
      <g clipPath="url(#disco-clip)">
        {Array.from({ length: 36 }, (_, index) => {
          const col = index % 6;
          const row = Math.floor(index / 6);
          const fills = ["#fffaf0", "#d995a5", "#c8c2bc", "#e5bc66", "#a8b9a0", "#ffffff"];
          return (
            <rect
              key={index}
              x={34 + col * 9}
              y={14 + row * 9}
              width="8"
              height="8"
              fill={fills[(col + row * 2) % fills.length]}
            />
          );
        })}
      </g>
      <circle cx="60" cy="40" r="26" fill="none" stroke="#493831" strokeWidth="1.2" />
      <path d="M18 22l3 7 7 3-7 3-3 7-3-7-7-3 7-3zM100 50l2 5 5 2-5 2-2 5-2-5-5-2 5-2z" fill="#e5bc66" />
    </svg>
  ),
  cantar: (
    <svg viewBox="0 0 120 80" aria-hidden="true">
      <g transform="rotate(-24 56 42)">
        <rect x="50" y="34" width="12" height="40" rx="5" fill="#493831" />
        <rect x="48" y="31" width="16" height="6" rx="2" fill="#c8c2bc" />
        <ellipse cx="56" cy="20" rx="13" ry="15" fill="#d9d4cf" stroke="#493831" strokeWidth="2" />
        <path d="M45 14h22M44 20h24M45 26h22M50 6v28M56 5v30M62 6v28" stroke="#8a8380" strokeWidth="1" />
      </g>
      <g fill="#a74350">
        <path d="M88 18v20a5 4 0 1 1-2-3V22l14-4v16a5 4 0 1 1-2-3V14z" />
        <path d="M22 46v14a4 3 0 1 1-2-2.5V46z" />
      </g>
    </svg>
  ),
};

function LoveBoard({ onClose }: { onClose: () => void }) {
  const hobbies = [
    { id: "cine", label: "Ir al cine" },
    { id: "leer", label: "Leer" },
    { id: "parques", label: "Visitar parques" },
    { id: "aire", label: "Disfrutar experiencias al aire libre" },
    { id: "bailar", label: "Bailar" },
    { id: "cantar", label: "Cantar" },
  ];

  return (
    <article
      className="love-board"
      role="dialog"
      aria-modal="true"
      aria-labelledby="note-title"
    >
      <button className="letter-close" type="button" onClick={onClose} autoFocus>
        cerrar <span aria-hidden="true">×</span>
      </button>

      <header className="love-header">
        <p className="letter-kicker">05 · mis hobbies</p>
        <h2 id="note-title" className="love-title">
          Things I love
        </h2>
        <p className="love-sub">mis actividades favoritas</p>
      </header>

      <ul className="hobby-grid">
        {hobbies.map((hobby) => (
          <li className={`hobby-cut hobby-${hobby.id}`} key={hobby.id}>
            {hobbyArt[hobby.id]}
            <span>{hobby.label}</span>
          </li>
        ))}
      </ul>

      <blockquote className="love-quote">
        <svg className="quote-notes" viewBox="0 0 40 30" aria-hidden="true">
          <path d="M8 6v14a4 3 0 1 1-2-2.5V6l14-4v14a4 3 0 1 1-2-2.5V4z" fill="#a74350" />
        </svg>
        “Aunque tengo mi lado analítico, también tengo uno bastante
        espontáneo. ¡Si hay música, seguramente terminaré cantando o bailando!”
      </blockquote>

      <span className="paper-star love-star-a" aria-hidden="true" />
      <span className="paper-heart love-heart" aria-hidden="true" />
      <PaperFlower className="love-flower" />
    </article>
  );
}

function DreamsBoard({ onClose }: { onClose: () => void }) {
  const values = [
    {
      name: "Empatía",
      text: "Comprender a los demás y reconocer diferentes perspectivas.",
    },
    {
      name: "Respeto",
      text: "Valorar las ideas, diferencias y opiniones de las personas.",
    },
    {
      name: "Responsabilidad",
      text: "Comprometerme con mis decisiones y acciones.",
    },
  ];

  return (
    <article
      className="dreams-board"
      role="dialog"
      aria-modal="true"
      aria-labelledby="note-title"
    >
      <button className="letter-close" type="button" onClick={onClose} autoFocus>
        cerrar <span aria-hidden="true">×</span>
      </button>

      <header className="dreams-header">
        <p className="letter-kicker">06 · mi vision board</p>
        <h2 id="note-title" className="dreams-title">
          My dreams
        </h2>
      </header>

      <div className="dream-collages">
        <section className="dream-collage dream-world">
          <div className="dream-art">
            <svg className="map-cut" viewBox="0 0 160 90" aria-hidden="true">
              <rect width="160" height="90" fill="#cfe0c3" />
              <path d="M0 30h160M0 60h160M40 0v90M80 0v90M120 0v90" stroke="#8fa46a" strokeOpacity=".35" />
              <path d="M14 22c10-8 26-6 30 4s-6 18-2 28-12 14-18 6-16-28-10-38z" fill="#e5bc66" />
              <path d="M70 16c14-6 34-2 40 8s-8 14-4 22-14 18-22 10-26-30-14-40z" fill="#e5bc66" />
              <path d="M118 52c8-4 20 0 22 8s-10 12-18 8-10-12-4-16z" fill="#e5bc66" />
              <path d="M30 40 C 60 10, 90 70, 128 58" fill="none" stroke="#a74350" strokeWidth="2" strokeDasharray="4 4" />
              <path d="M128 58c0-6 8-6 8 0 0 5-4 9-4 9s-4-4-4-9z" fill="#a74350" />
            </svg>
            <div className="boarding-pass">
              <span>boarding pass</span>
              <strong>destino: el mundo</strong>
            </div>
          </div>
          <h3>Conocer el mundo</h3>
          <p>
            Viajar, descubrir nuevas culturas, conocer diferentes formas de
            vivir y coleccionar experiencias inolvidables.
          </p>
        </section>

        <section className="dream-collage dream-family">
          <div className="dream-art">
            <div className="polaroid dream-photo dream-home-card">
              <svg className="dream-home-art" viewBox="0 0 100 100" role="img" aria-label="Ilustración vintage de un hogar">
                <rect width="100" height="100" fill="#eedfc4" />
                <circle cx="76" cy="22" r="9" fill="#e3b85c" opacity="0.85" />
                <path d="M10 20c4-3 9-3 13 0M17 28c3-2 6-2 9 0" fill="none" stroke="#c9b48f" strokeWidth="1.4" strokeLinecap="round" />
                <path d="M0 74c18-10 34-9 52-3s32 6 48-2v31H0z" fill="#a8b9a0" />
                <path d="M0 84c22-6 44-5 64 0s28 3 36 0v16H0z" fill="#7d9274" />
                <path d="M62 30v-11h7v16" fill="#8c5a4a" />
                <path d="M65.5 16c-3-3 2-5-1-8M68 15c2-3-2-5 1-8" fill="none" stroke="#c9b48f" strokeWidth="1.2" strokeLinecap="round" />
                <path d="M26 52h48v28H26z" fill="#f7eedd" stroke="#6b4a3e" strokeWidth="1.4" />
                <path d="M20 54l30-26 30 26z" fill="#a74350" stroke="#6b4a3e" strokeWidth="1.4" strokeLinejoin="round" />
                <path d="M30 49l20-17 20 17" fill="none" stroke="#c76b73" strokeWidth="1" strokeDasharray="2 2" />
                <path d="M44 80V64a6 6 0 0 1 12 0v16z" fill="#6f9aa8" stroke="#6b4a3e" strokeWidth="1.2" />
                <circle cx="53" cy="72" r="0.9" fill="#e3b85c" />
                <rect x="30" y="58" width="9" height="9" fill="#e3b85c" stroke="#6b4a3e" strokeWidth="1.2" />
                <rect x="61" y="58" width="9" height="9" fill="#e3b85c" stroke="#6b4a3e" strokeWidth="1.2" />
                <path d="M34.5 58v9M30 62.5h9M65.5 58v9M61 62.5h9" stroke="#6b4a3e" strokeWidth="0.8" />
                <path d="M29 68h11M60 68h11" stroke="#d995a5" strokeWidth="2.4" strokeLinecap="round" />
                <path d="M48 46.2c-1.4-1.6-3.6-.4-2.6 1.4.6 1 2.6 2.4 2.6 2.4s2-1.4 2.6-2.4c1-1.8-1.2-3-2.6-1.4z" transform="translate(2 -5) scale(1)" fill="#a74350" />
                <path d="M4 82v-8M10 82v-8M84 82v-8M90 82v-8M96 82v-8M2 76h12M82 76h16" stroke="#f7eedd" strokeWidth="1.3" strokeLinecap="round" />
                <circle cx="16" cy="66" r="7" fill="#7d9274" />
                <path d="M16 72v10" stroke="#6b4a3e" strokeWidth="1.6" />
                <circle cx="13" cy="64" r="1.2" fill="#d995a5" />
                <circle cx="19" cy="67" r="1.2" fill="#d995a5" />
                <path d="M44 80l-4 12M56 80l4 12" stroke="#e9dcc2" strokeWidth="1.2" strokeDasharray="2 2" />
                <rect x="1.5" y="1.5" width="97" height="97" fill="none" stroke="#6b4a3e" strokeWidth="0.6" opacity="0.35" />
              </svg>            </div>
            <svg className="dream-house" viewBox="0 0 80 70" aria-hidden="true">
              <path d="M8 34L40 8l32 26" fill="none" stroke="#7d9274" strokeWidth="5" strokeLinejoin="round" />
              <path d="M16 32h48v34H16z" fill="#f4e8d5" stroke="#7d9274" strokeWidth="2" />
              <path d="M34 66V48h12v18" fill="#d995a5" />
              <path d="M40 30c-3-5-10-3-8 3 1 3 8 8 8 8s7-5 8-8c2-6-5-8-8-3z" fill="#a74350" />
            </svg>
          </div>
          <h3>Construir una familia</h3>
          <p>
            Formar una familia estable, construir un hogar lleno de amor y
            disfrutar de los pequeños momentos de la vida.
          </p>
        </section>

        <section className="dream-collage dream-leader">
          <div className="dream-art">
            <svg className="leader-art" viewBox="0 0 160 90" aria-hidden="true">
              <path d="M18 82h28V64h28V46h28V28h28v54z" fill="#a8b9a0" />
              <path d="M18 82h28V64h28V46h28V28h28" fill="none" stroke="#f4e8d5" strokeWidth="2" strokeDasharray="5 4" />
              <path d="M116 28V4" stroke="#493831" strokeWidth="2.5" />
              <path d="M117 5h24l-6 7 6 7h-24z" fill="#d995a5" />
              <path d="M30 20l3 7 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1zM62 10l2 4 4 1-3 3 1 4-4-2-4 2 1-4-3-3 4-1z" fill="#e5bc66" />
            </svg>
          </div>
          <h3>Convertirme en una líder</h3>
          <p>
            Alcanzar una posición de liderazgo en la que pueda impulsar nuevas
            ideas, desarrollar proyectos y contribuir al crecimiento de mi
            equipo.
          </p>
        </section>
      </div>

      <section className="dream-values" aria-labelledby="values-title">
        <h3 id="values-title">mis valores</h3>
        <ul>
          {values.map((value, index) => (
            <li className={`value-note value-${index + 1}`} key={value.name}>
              <strong>{value.name}</strong>
              <span>{value.text}</span>
            </li>
          ))}
        </ul>
      </section>

      <p className="dreams-quote">
        “Quiero construir una vida de la que me sienta orgullosa, sin dejar de
        disfrutar el camino”
      </p>

      <span className="paper-star dream-star-a" aria-hidden="true" />
      <span className="paper-star dream-star-b" aria-hidden="true" />
      <span className="paper-star dream-star-c" aria-hidden="true" />
    </article>
  );
}

export default function App() {
  const [activeScrap, setActiveScrap] = useState<Scrap | null>(null);

  useEffect(() => {
    if (!activeScrap) return;
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setActiveScrap(null);
    };
    window.addEventListener("keydown", closeOnEscape);
    return () => window.removeEventListener("keydown", closeOnEscape);
  }, [activeScrap]);

  return (
    <PhotoProvider>
    <main className="viewport">
      <section className="scrapbook" aria-label="Presentación personal de Ana Sofía">
        <ModeSwitch />
        <div className="paper-shadow" aria-hidden="true" />
        <div className="pink-paper">
          <div className="paper-crease crease-one" aria-hidden="true" />
          <div className="paper-crease crease-two" aria-hidden="true" />
        </div>

        <div className="fabric-swatch" aria-hidden="true">
          <span />
        </div>
        <div className="metal-clip" aria-hidden="true" />
        <div className="metal-clip metal-clip-small" aria-hidden="true" />

        <header className="hero-copy">
          <p className="little-note">a tiny scrapbook about</p>
          <MagazineTitle />
          <div className="name-tag">
            <span>Ana Sofía</span>
            <strong>Vizcardo Gómez</strong>
          </div>
        </header>

        <div className="main-photo-group">
          <span className="photo-tape tape-top" aria-hidden="true" />
          <Polaroid photoId="portada-principal" className="hero-polaroid" label="COLOCA TU FOTO AQUÍ" />
          <span className="scribble-heart" aria-hidden="true" />
          <span className="caption-arrow" aria-hidden="true">
            that's me
          </span>
        </div>

        <Polaroid
          photoId="portada-recuerdo"
          className="memory-polaroid"
          label="AÑADE OTRA FOTO"
          small
        />

        <div className="scraps" aria-label="Apartados de la presentación">
          {scraps.map((scrap) => (
            <ScrapButton key={scrap.id} scrap={scrap} onOpen={setActiveScrap} />
          ))}
        </div>

        <div className="bow bow-one" aria-hidden="true">
          <span />
        </div>
        <div className="bow bow-two" aria-hidden="true">
          <span />
        </div>
        <div className="bow bow-three" aria-hidden="true">
          <span />
        </div>
        <div className="flower flower-one" aria-hidden="true">
          <i />
          <i />
          <i />
          <i />
          <b />
        </div>
        <div className="flower flower-two" aria-hidden="true">
          <i />
          <i />
          <i />
          <i />
          <b />
        </div>
        <div className="flower flower-three" aria-hidden="true">
          <i />
          <i />
          <i />
          <i />
          <b />
        </div>
        <span className="paper-star star-one" aria-hidden="true" />
        <span className="paper-star star-two" aria-hidden="true" />
        <span className="paper-star star-three" aria-hidden="true" />
        <span className="paper-star star-four" aria-hidden="true" />
        <span className="paper-heart heart-one" aria-hidden="true" />
        <span className="paper-heart heart-two" aria-hidden="true" />
        <span className="paper-heart heart-three" aria-hidden="true" />
        <span className="postage-stamp" aria-hidden="true">LOVE</span>
        <span className="stitched-line" aria-hidden="true" />
        <p className="footer-note">made of memories, dreams & little things</p>

        {activeScrap && (
          <div
            className="note-backdrop"
            role="presentation"
            onMouseDown={(event) => {
              if (event.target === event.currentTarget) setActiveScrap(null);
            }}
          >
            {activeScrap.id === "story" ? (
              <StoryLetter onClose={() => setActiveScrap(null)} />
            ) : activeScrap.id === "education" ? (
              <EducationNotebook onClose={() => setActiveScrap(null)} />
            ) : activeScrap.id === "career" ? (
              <CareerBoard onClose={() => setActiveScrap(null)} />
            ) : activeScrap.id === "people" ? (
              <PeopleAlbum onClose={() => setActiveScrap(null)} />
            ) : activeScrap.id === "love" ? (
              <LoveBoard onClose={() => setActiveScrap(null)} />
            ) : activeScrap.id === "dreams" ? (
              <DreamsBoard onClose={() => setActiveScrap(null)} />
            ) : (
            <article
              className={`expanded-note expanded-${activeScrap.id}`}
              role="dialog"
              aria-modal="true"
              aria-labelledby="note-title"
            >
              <span className="note-tape" aria-hidden="true" />
              <button
                className="close-note"
                type="button"
                onClick={() => setActiveScrap(null)}
                autoFocus
              >
                cerrar <span aria-hidden="true">×</span>
              </button>
              <p className="note-kicker">{activeScrap.eyebrow} / un pedacito de mí</p>
              <h2 id="note-title">{activeScrap.title}</h2>
              <p className="note-translation">{activeScrap.subtitle}</p>
              <div className="editable-area">
                <p>{activeScrap.prompt}</p>
                <span>ESPACIO EDITABLE</span>
              </div>
              <div className="note-photo-slot">
                <span>AÑADE UNA FOTO</span>
              </div>
              <p className="note-reminder">Hazlo tuyo: reemplaza estos textos y fotografías.</p>
            </article>
            )}
          </div>
        )}
      </section>
    </main>
    </PhotoProvider>
  );
}
