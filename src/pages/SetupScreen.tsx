export function SetupScreen() {
  return (
    <div className="mx-auto flex min-h-svh w-full max-w-lg items-center px-4 py-8">
      <section className="system-frame w-full p-5">
        <p className="font-mono text-[10px] tracking-[0.32em] text-gold">SISTEMA OFFLINE</p>
        <h1 className="mt-2 font-display text-2xl">A janela ainda não tem banco</h1>
        <p className="mt-3 text-sm leading-relaxed text-muted">
          O app usa Firebase Authentication e Cloud Firestore. As chaves do app web ficam no
          navegador; as regras do Firestore é que protegem os dados.
        </p>
        <ol className="mt-4 list-decimal space-y-2 pl-5 text-sm leading-relaxed">
          <li>
            Abra o projeto em{' '}
            <a
              className="text-cyan underline"
              href="https://console.firebase.google.com/"
              target="_blank"
              rel="noreferrer"
            >
              console.firebase.google.com
            </a>
            .
          </li>
          <li>Ative Authentication com e-mail e senha.</li>
          <li>Crie o Cloud Firestore e publique o arquivo firestore.rules.</li>
          <li>Registre um app Web e copie a configuração para .env.local.</li>
          <li>Reinicie o npm run dev.</li>
        </ol>
      </section>
    </div>
  )
}
