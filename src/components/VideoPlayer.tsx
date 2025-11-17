export function VideoPlayer({ src, poster }:{ src:string, poster?:string }) {
  return (
    <video className="w-full rounded" controls poster={poster} preload="metadata">
      <source src={src} />
      Votre navigateur ne supporte pas la vidéo HTML5.
    </video>
  )
}

