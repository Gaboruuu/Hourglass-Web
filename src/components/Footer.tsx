import { formatDateTime } from "@/domain/time";
import { useEvents } from "@/state/events";
import styles from "./Footer.module.css";
import { Logo } from "./Logo";

const PORTFOLIO = "https://gaborgabriel.com";
const GITHUB = "https://github.com/Gaboruuu";

const COLUMNS = [
  {
    title: "Hourglass",
    links: [
      { name: "About the project", url: `${PORTFOLIO}/projects/hourglass` },
      { name: "Mobile app code", url: `${GITHUB}/Hourglass` },
    ],
  },
  {
    title: "Other projects",
    links: [
      { name: "Project Vault", url: `${PORTFOLIO}/projects/project-vault` },
      { name: "Local Movie QT", url: `${PORTFOLIO}/projects/local-movie-qt` },
      { name: "All projects", url: `${PORTFOLIO}/projects/` },
    ],
  },
  {
    title: "Gabor Gabriel",
    links: [
      { name: "Portfolio", url: PORTFOLIO },
      { name: "GitHub", url: GITHUB },
      { name: "LinkedIn", url: "https://www.linkedin.com/in/gabriel-gabor-9864a6354/" },
    ],
  },
];

export function Footer() {
  const { saved } = useEvents();

  return (
    <footer className={styles.footer}>
      <div className={styles.inside}>
        <div className={styles.columns}>
          <div>
            <Logo />
            <p className={styles.about}>
              Keeps track of limited events and resets across your gacha games, so you know what to finish first. Also a
              mobile app.
            </p>
          </div>
          {COLUMNS.map(({ title, links }) => (
            <div key={title}>
              <h2>{title}</h2>
              <ul>
                {links.map(({ name, url }) => (
                  <li key={url}>
                    <a href={url} target="_blank" rel="noopener">
                      {name}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <div className={styles.legal}>
          <p>
            © {new Date().getFullYear()} Gabor Gabriel.
            {saved && ` Events last loaded ${formatDateTime(saved.savedAt)}.`}
          </p>
          <p>
            Unofficial fan project, not affiliated with any game publisher. Game names and artwork belong to their
            owners.
          </p>
        </div>
      </div>
    </footer>
  );
}
