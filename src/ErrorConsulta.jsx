export default function ErrorConsulta({ mensaje, reintentar }) {
  return (
    <div role="alert">
      <p>{mensaje}</p>
      <button className="mt-4 rounded-lg bg-tinta px-5 py-3 text-white hover:bg-arcilla"
        onClick={reintentar}>
        Reintentar
      </button>
    </div>
  );
}
