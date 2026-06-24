/**
 * Mock de ambiente NUI (FiveM) para rodar a interface no navegador durante o dev.
 *
 * Fora do jogo não existe `GetParentResourceName`, o `fetch` para
 * `https://<resource>/<callback>` não resolve, e o client nunca dispara os
 * `SendNUIMessage`. Este módulo simula tudo isso. Todo o corpo fica atrás de
 * `import.meta.env.DEV && isBrowser()`, então em produção (`vite build`) vira
 * código morto e some do bundle, e dentro do CEF do FiveM não ativa.
 */
import isBrowser from "@utils/isBrowser";

if (import.meta.env.DEV && isBrowser()) {
  const THEME_URL = "https://atmusbr.github.io/theme.json";
  const BACKGROUND_URL = "https://atmusbr.github.io/background-customize.jpg";
  const FAVICON_URL = "https://atmusbr.github.io/favicon.png";

  const RESOURCE = "spawn";

  // 1) Stub do resource name (usado por fetchNui/registerTheme).
  if (typeof window.GetParentResourceName !== "function") {
    window.GetParentResourceName = () => RESOURCE;
  }

  // 2) Intercepta as chamadas NUI (https://<resource>/<callback>).
  const realFetch = window.fetch.bind(window);
  let themeCache = null;

  const getTheme = async () => {
    if (themeCache) return themeCache;
    try {
      const res = await realFetch(THEME_URL);
      themeCache = await res.json();
    } catch (err) {
      console.warn("[mock] falha ao buscar theme.json, usando defaults", err);
      themeCache = {};
    }
    return themeCache;
  };

  const now = () => Math.floor(Date.now() / 1000);

  // Seed de personagens (shape consumido por Select.vue).
  const characters = [
    {
      Name: "John Carter",
      Passport: 1024,
      Blood: "O+",
      Bank: 152340,
      Playing: 86_400 + 5_400, // segundos
      LastLogin: now() - 3600,
      CreatedAt: now() - 86_400 * 120,
      Ped: now() + 86_400 * 7, // ped liberado por 7 dias
    },
    {
      Name: "Maria Souza",
      Passport: 2048,
      Blood: "A-",
      Bank: 8230,
      Playing: 3600 * 12,
      LastLogin: now() - 86_400 * 2,
      CreatedAt: now() - 86_400 * 30,
      Ped: 0,
    },
  ];

  const locations = [
    { Name: "Centro" },
    { Name: "Praia" },
    { Name: "Aeroporto" },
    { Name: "Subúrbio" },
  ];

  const callbacks = {
    Theme: () => getTheme(),
    Config: () => ({
      SlotPrice: 50,
      Slots: 3,
      Gemstone: 250,
      Characters: characters,
    }),
    // Compra de slot — retorna truthy pra confirmar.
    PurchaseSlot: () => true,
    // Liberação de ped — retorna timestamp de validade (7 dias).
    Request: () => now() + 86_400 * 7,
    CharacterChosen: (body) => {
      console.log("[mock] CharacterChosen", body);
      return {};
    },
    SwitchCharacter: (body) => {
      console.log("[mock] SwitchCharacter", body);
      return {};
    },
    NewCharacter: (body) => {
      console.log("[mock] NewCharacter", body);
      return {};
    },
    Chosen: (body) => {
      console.log("[mock] Chosen", body);
      return {};
    },
    Spawn: (body) => {
      console.log("[mock] Spawn", body);
      return {};
    },
  };

  window.fetch = async (input, init) => {
    const url = typeof input === "string" ? input : (input?.url ?? "");
    const match = /^https?:\/\/(?:spawn|vrp|nui-fallback)\/(.+)$/.exec(url);
    if (!match) return realFetch(input, init);

    const method = match[1];
    let body = {};
    try {
      if (init?.body) body = JSON.parse(init.body);
    } catch {
      /* corpo não-JSON, ignora */
    }
    const handler = callbacks[method];
    if (!handler) console.warn("[mock] callback não mapeado:", method, body);
    const data = handler ? await handler(body) : {};
    return new Response(JSON.stringify(data ?? {}), {
      status: 200,
      headers: { "Content-Type": "application/json" },
    });
  };

  // 3) Favicon + fundo (simula a cena do jogo atrás da NUI transparente).
  const applyAssets = () => {
    let icon = document.querySelector("link[rel~='icon']");
    if (!icon) {
      icon = document.createElement("link");
      icon.rel = "icon";
      document.head.appendChild(icon);
    }
    icon.href = FAVICON_URL;

    const s = document.body.style;
    s.backgroundImage = `url("${BACKGROUND_URL}")`;
    s.backgroundSize = "cover";
    s.backgroundPosition = "center";
    s.backgroundRepeat = "no-repeat";
  };
  if (document.body) applyAssets();
  else document.addEventListener("DOMContentLoaded", applyAssets);

  // 4) Helpers pra testar QUALQUER message pelo console (window.nui).
  const send = (Action, Payload) =>
    window.postMessage({ Action, Payload }, "*");

  window.nui = {
    send,
    notify: (type, title, text) =>
      send("Notify", { Type: type, Title: title, Message: text }),
    // Dispara o dialog de liberação de ped (Payload = preço).
    request: (price = 100) => send("Request", price),
    // Abre a tela de seleção de localização (Payload = array de locations).
    location: (locs = locations) => send("Location", locs),
    close: () => send("Close"),
  };

  const seed = () => {
    // A tela inicial já é montada pelo fetch Config (App.vue onMounted).
    // Aqui só logamos os helpers de teste.
    console.log(
      [
        "%c[mock] Helpers de teste (window.nui):",
        "  nui.notify('verde', 'Título', 'Mensagem')             // toast verde",
        "  nui.notify('vermelho', 'Erro', 'Algo deu errado')     // toast vermelho",
        "  nui.notify('amarelo', 'Aviso', 'Atenção')             // toast amarelo",
        "  nui.request(100)                                       // dialog liberar ped",
        "  nui.location()                                         // abre seleção de local",
        "  nui.close()                                            // fecha a NUI",
        "  nui.send('MeuEvento', { chave: 'valor' })             // evento customizado",
      ].join("\n"),
      "font-weight:bold",
    );
  };

  // Espera o mount/listeners (useNuiEvent registra no onMounted).
  setTimeout(seed, 50);
}
