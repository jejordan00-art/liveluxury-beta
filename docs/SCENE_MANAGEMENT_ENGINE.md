# Motor de Gestión de Escenas (`BroadcastScene`, Escenario 3)

- `createScene()` y `switchLiveScene()` cambian realmente `activeLiveSceneId` en el backend y bloquean escenas ajenas (`CROSS_CREATOR_SCENE_DENIED`).
