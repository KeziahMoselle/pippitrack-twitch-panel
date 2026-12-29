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
        src="https://www.google.com/s2/favicons?domain=ameobea.me&sz=16"
        alt="osutrack"
        width={10}
        height={10}
      />
    </a>
  )
}
