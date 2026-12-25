import { useEffect, useState } from 'react';
import { useGame } from './state/useGame';
import { loadSettings, saveSettings, type Settings } from './state/save';
import { HomeScreen } from './screens/HomeScreen';
import { MessagesScreen } from './screens/MessagesScreen';
import { ChatScreen } from './screens/ChatScreen';
import { ContactsScreen } from './screens/ContactsScreen';
import { GalleryScreen } from './screens/GalleryScreen';
import { PhoneScreen } from './screens/PhoneScreen';
import { SettingsScreen } from './screens/SettingsScreen';
import { MediaViewer } from './components/MediaViewer';
import { StatusBar } from './components/StatusBar';
import { NotificationBanner } from './components/NotificationBanner';
import { ChapterCard } from './components/ChapterCard';
import { FinalCard } from './components/FinalCard';
import { PLANNED_CHAPTERS } from './narrative';
import { canStartChapter } from './platform';
import { endingSummary } from './narrative/ending';
import { DevPanel } from './components/DevPanel';
import { CallScreen } from './components/CallScreen';
import { GameStateContext } from './components/GameContext';

export type AppId = 'home' | 'messages' | 'contacts' | 'gallery' | 'phone' | 'settings';

export function App() {
  const [settings, setSettings] = useState<Settings>(loadSettings);
  const game = useGame(settings);
  const [app, setApp] = useState<AppId>('home');
  const [viewing, setViewing] = useState<string | null>(null);
  // The end-of-chapter card can be hidden to browse the phone; it comes back from the home-screen pill (or on reload).
  const [cardHidden, setCardHidden] = useState<number | null>(null);
  useEffect(() => saveSettings(settings), [settings]);

  const openChat = (id: string) => { setApp('messages'); game.setOpenConv(id); game.setBanner(null); };
  const goHome = () => { game.setOpenConv(null); setApp('home'); };

  const cardChapter = game.wait.type === 'chapterEnd' ? game.wait.chapter
    : game.wait.type === 'done' && game.state.finished ? Math.max(0, ...game.state.completedChapters) : null;
  const showCard = cardChapter !== null && cardHidden !== cardChapter && (game.wait.type === 'chapterEnd' || app === 'home');

  let screen;
  if (app === 'messages' && game.openConv) screen = <ChatScreen game={game} convId={game.openConv} onBack={() => game.setOpenConv(null)} onMedia={setViewing} />;
  else if (app === 'messages') screen = <MessagesScreen game={game} onOpen={openChat} />;
  else if (app === 'contacts') screen = <ContactsScreen game={game} onOpen={openChat} />;
  else if (app === 'gallery') screen = <GalleryScreen game={game} onMedia={setViewing} />;
  else if (app === 'phone') screen = <PhoneScreen game={game} onOpen={openChat} />;
  else if (app === 'settings') screen = <SettingsScreen settings={settings} onChange={setSettings} onReset={() => { game.reset(); goHome(); }} />;
  else screen = <HomeScreen game={game} onApp={(a) => { setApp(a); }} endOfChapter={cardChapter !== null && cardHidden === cardChapter ? cardChapter : null} onShowCard={() => setCardHidden(null)} />;

  return (
    <GameStateContext.Provider value={game.state}>
    <div className={`stage text-${settings.textSize} ${settings.reducedMotion ? 'reduced' : ''}`}>
      <div className="phone">
        <StatusBar minutes={game.state.minutes} />
        <div className="screen">{screen}</div>
        {game.banner && <NotificationBanner banner={game.banner} onTap={() => openChat(game.banner!.conv)} />}
        {viewing && <MediaViewer id={viewing} onClose={() => setViewing(null)} />}
        {game.wait.type === 'call' && (() => { const n = game.wait.node; return <CallScreen key={n.id} nodeId={n.id} callId={n.callId} from={n.from} video={n.video} lines={n.lines}
          fill={(t) => game.fill(t)} speed={settings.speed} sound={settings.sound} voices={settings.voices} onEnd={(o, picks) => game.endCall(o, picks, n.id)} />; })()}
        {showCard && cardChapter === PLANNED_CHAPTERS[PLANNED_CHAPTERS.length - 1].number && <FinalCard summary={endingSummary(game.state)}
          onDismiss={() => { setCardHidden(cardChapter); goHome(); }} onNewGame={() => { setCardHidden(null); game.reset(); goHome(); }} />}
        {showCard && cardChapter !== PLANNED_CHAPTERS[PLANNED_CHAPTERS.length - 1].number && <ChapterCard chapter={cardChapter!} finished={game.wait.type === 'done'}
          onContinue={() => { if (game.wait.type !== 'chapterEnd') return; const ch = game.wait.chapter; void canStartChapter(ch + 1).then((ok) => { if (ok) game.ackChapter(ch); }); }}
          onDismiss={() => { setCardHidden(cardChapter); goHome(); }} />}
        <button className="home-bar" aria-label="Home" onClick={goHome} />
      </div>
      {import.meta.env.DEV && new URLSearchParams(location.search).has('dev') && <DevPanel game={game} />}
    </div>
    </GameStateContext.Provider>
  );
}
