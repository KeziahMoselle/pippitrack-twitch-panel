import osutrackFavicon from '../assets/osutrack-favicon.png'

export default function OsutrackCredit() {
  return (
    <a
      href="https://ameobea.me/osutrack/"
      target="_blank"
      rel="noreferrer noopener"
      className="osutrack-credit"
      title="Data via osutrack (ameobea.me)"
      onClick={(e) => e.stopPropagation()}
    >
      <img
        src={osutrackFavicon}
        alt="osutrack"
        width={10}
        height={10}
      />
    </a>
  )
}
