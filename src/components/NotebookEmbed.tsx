export function NotebookEmbed({ url, height=500 }:{ url:string, height?:number }) {
  return (
    <iframe src={url} className="w-full border rounded" style={{height}} title="Notebook" />
  )
}

