import { AnimatePresence, motion } from "motion/react";
import {
  Check,
  ChevronDown,
  Copy,
  Languages,
  Maximize2,
  ChevronRight,
  Clock,
  Crosshair,
  Flag,
  Heart,
  MapPin,
  Route,
  Share2,
  Store as StoreIcon,
} from "lucide-react";
import { useEffect, useRef, useState, type ReactNode } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { createPortal } from "react-dom";
import { renderToStaticMarkup } from "react-dom/server";
import { MapContainer, Marker, TileLayer, useMap } from "react-leaflet";
import { CATALOG, STORES } from "@/lib/data";
import { useApp } from "@/lib/store";
import type { Find, Product, Store } from "@/lib/types";
import { cn } from "@/lib/utils";
import { FlagIcon } from "./Magazine2";
import { celebrateCarry } from "./celebrate";
import {
  BackButton,
  C,
  IconBtn,
  PillButton,
  Price,
  ProductImg,
  SearchCircle,
  MOTION,
  CenterCard,
} from "./ui";

const ME: [number, number] = [35.659, 139.7006];
/** 미리 그려 담은 OpenFreeMap Positron 타일 범위 (넓은 범위 z12–14, 시부야 z15–17) */
const BOUNDS = L.latLngBounds([35.64, 139.685], [35.705, 139.825]);
const TILE_URL = `${import.meta.env.BASE_URL}tiles/{z}/{x}/{y}.png`;
/** 좌표가 없는 발견(내가 올린 글)은 x/y를 시부야 화면 범위에 맞춰 둔다 */
const findLatLng = (f: Find): [number, number] =>
  f.lat != null && f.lng != null
    ? [f.lat, f.lng]
    : [35.665 - (f.y / 100) * 0.012, 139.692 + (f.x / 100) * 0.016];

/** 영업시간은 지도 카드('22:30까지')와 같은 24시간 표기로 (11/30) */
const hoursLabel = (h: string) => h.replace(" - ", "~");

const meIcon = L.divIcon({
  className: "",
  iconSize: [24, 24],
  iconAnchor: [12, 12],
  html: `<span class="relative block size-6"><span class="absolute inset-0 animate-ping rounded-full opacity-40" style="background:${C.me}"></span><span class="absolute inset-0 rounded-full border-2 border-white shadow-[0_0_16px_rgba(79,136,237,0.8)]" style="background:${C.me}"></span></span>`,
});
const storeIcon = (on: boolean, n = 0) => {
  const d = on ? 40 : 32;
  // 남은 '꼭 살래' 수: 하트 + 숫자 배지 (11/30 결정)
  const badge = n
    ? `<span class="font-[family-name:var(--font-noto)] absolute -top-2 -right-3 flex h-5 items-center gap-0.5 rounded-full bg-white pr-1.5 pl-1 text-[12px] leading-5 font-bold" style="color:${C.ink};box-shadow:0 1px 4px rgba(0,0,0,.18)">${renderToStaticMarkup(<Heart className="size-3" style={{ color: C.pinkLine, fill: C.pink }} />)}${n}</span>`
    : "";
  return L.divIcon({
    className: "",
    iconSize: [d, d],
    iconAnchor: [d / 2, d / 2],
    html: `<span class="relative grid size-full place-items-center rounded-full border-2 transition" style="background:${on ? C.btn : "#D9D9D9"};border-color:${on ? "#fff" : "#3A3A40"};color:${on ? "#fff" : "#3A3A40"}">${renderToStaticMarkup(<StoreIcon className="size-5" strokeWidth={1.6} />)}${badge}</span>`,
  });
};
const flagIcon = (hot: boolean) =>
  L.divIcon({
    className: "",
    iconSize: [24, 28],
    iconAnchor: [4, 28],
    html: `<span class="block${hot ? " animate-bounce" : ""}">${renderToStaticMarkup(<FlagIcon className="h-7 w-6" />)}</span>`,
  });

/** 지도 이동 제어: 선택 매장·포커스한 발견으로 부드럽게 옮긴다 */
function Fly({ to, zoom }: { to: [number, number] | null; zoom?: number }) {
  const map = useMap();
  useEffect(() => {
    if (to)
      map.flyTo(to, zoom ?? Math.max(map.getZoom(), 16), { duration: 0.6 });
  }, [to?.[0], to?.[1]]); // eslint-disable-line react-hooks/exhaustive-deps
  return null;
}
function Locate({ tick }: { tick: number }) {
  const map = useMap();
  useEffect(() => {
    if (tick) map.flyTo(ME, 16, { duration: 0.6 });
  }, [tick]); // eslint-disable-line react-hooks/exhaustive-deps
  return null;
}

/** 발견 글 정보 카드용 작은 지도: 그 발견의 실제 위치를 가운데 깃발로. 움직이지 않는 그림처럼 쓴다 */
export function MiniMap({ f, className }: { f: Find; className?: string }) {
  const at = findLatLng(f);
  // 자세한 타일(z15–17)은 시부야 주변에만 있다. 그 밖(도쿄역·긴자 등)은 넓은 범위 z14로 보여 준다
  const detail =
    at[0] > 35.651 && at[0] < 35.668 && at[1] > 139.69 && at[1] < 139.709;
  return (
    <div
      className={cn("pointer-events-none relative isolate", className)}
      aria-hidden
    >
      <MapContainer
        center={at}
        zoom={detail ? 16 : 14}
        minZoom={12}
        maxZoom={17}
        zoomControl={false}
        attributionControl={false}
        dragging={false}
        scrollWheelZoom={false}
        doubleClickZoom={false}
        touchZoom={false}
        boxZoom={false}
        keyboard={false}
        className="size-full"
        style={{ background: "#F4F4F4" }}
      >
        <TileLayer
          url={TILE_URL}
          bounds={BOUNDS}
          maxNativeZoom={detail ? 17 : 14}
        />
      </MapContainer>
      {/* 깃발 끝(아래 왼쪽)이 위치를 가리키게 */}
      <FlagIcon className="absolute top-1/2 left-1/2 z-[500] h-6 w-6 -translate-y-full" />
    </div>
  );
}

/** 매장 상세 비교용: ?near=a(가로 사진 줄) | b(세로 목록), ?addr=a(일본어 주소 함께) | b(크게 보여주기 카드) */
const Q =
  typeof location !== "undefined"
    ? new URLSearchParams(location.search)
    : new URLSearchParams();
const NEAR = Q.get("near") || "";
const ADDR = Q.get("addr") || "";

/** 두 매장 사이 걸어서 걸리는 시간(분) — 직선 거리 ÷ 분당 80m, 최소 1분 */
const walkMin = (a: Store, b: Store) => {
  const R = 6371000;
  const dLat = ((b.lat - a.lat) * Math.PI) / 180;
  const dLng = ((b.lng - a.lng) * Math.PI) / 180;
  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((a.lat * Math.PI) / 180) *
      Math.cos((b.lat * Math.PI) / 180) *
      Math.sin(dLng / 2) ** 2;
  return Math.max(1, Math.round((2 * R * Math.asin(Math.sqrt(h))) / 80));
};

export function Map2() {
  const { finds, open, mapFocus, setMapFocus, notify, tripProducts } = useApp();
  const [showFinds, setShowFinds] = useState(true);
  const [near, setNear] = useState(true);
  const [openOnly, setOpenOnly] = useState(false);
  const [sel, setSel] = useState<string>(STORES[0].id);
  const [flyTo, setFlyTo] = useState<[number, number] | null>(null);
  const [locate, setLocate] = useState(0);
  const rail = useRef<HTMLDivElement>(null);
  const stores = STORES.filter((s) => !openOnly || s.open).sort((a, b) =>
    near ? a.distance - b.distance : 0,
  );
  const flags = finds.filter((f) => f.city === "도쿄" && (f.photo || f.mine));

  const go = (id: string, scroll = true) => {
    setSel(id);
    const s = STORES.find((x) => x.id === id);
    if (s) setFlyTo([s.lat, s.lng]);
    if (!scroll) return;
    const i = stores.findIndex((x) => x.id === id);
    const el = rail.current?.children[i] as HTMLElement | undefined;
    el?.scrollIntoView({
      behavior: "smooth",
      inline: "start",
      block: "nearest",
    });
  };
  useEffect(() => {
    if (!mapFocus) return;
    if (mapFocus.startsWith("f:")) {
      setShowFinds(true);
      const f = finds.find((x) => `f:${x.id}` === mapFocus);
      if (f) setFlyTo(findLatLng(f));
    } else if (STORES.some((s) => s.id === mapFocus))
      window.setTimeout(() => go(mapFocus), 200);
    const t = window.setTimeout(() => setMapFocus(null), 1600);
    return () => window.clearTimeout(t);
  }, [mapFocus]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <div
      className="pk relative mx-auto h-dvh w-full max-w-[480px] overflow-hidden"
      style={{ background: "#F4F4F2" }}
    >
      <MapContainer
        center={ME}
        zoom={16}
        minZoom={12}
        maxZoom={17}
        maxBounds={BOUNDS}
        maxBoundsViscosity={1}
        zoomControl={false}
        attributionControl={false}
        className="absolute inset-0 z-0 size-full"
        style={{ background: "#F4F4F2" }}
      >
        <TileLayer url={TILE_URL} bounds={BOUNDS} maxNativeZoom={17} />
        <Fly to={flyTo} />
        <Locate tick={locate} />
        <Marker
          position={ME}
          icon={meIcon}
          interactive={false}
          keyboard={false}
        />
        {showFinds &&
          flags.map((f) => (
            <Marker
              key={f.id}
              position={findLatLng(f)}
              icon={flagIcon(mapFocus === `f:${f.id}`)}
              title={`발견: ${f.title}`}
              eventHandlers={{ click: () => open({ type: "find", id: f.id }) }}
            />
          ))}
        {stores.map((s) => (
          <Marker
            key={
              s.id +
              (s.id === sel) +
              tripProducts.filter((p) => !p.purchased).length
            }
            position={[s.lat, s.lng]}
            icon={storeIcon(
              s.id === sel,
              tripProducts.filter(
                (p) =>
                  p.priority === "must" &&
                  !p.purchased &&
                  p.storeIds.includes(s.id),
              ).length,
            )}
            title={s.name}
            zIndexOffset={s.id === sel ? 1000 : 0}
            eventHandlers={{ click: () => go(s.id) }}
          />
        ))}
      </MapContainer>

      {/* 상단: 위치 · 검색 · 필터 */}
      <div className="pointer-events-none absolute inset-x-0 top-0 z-[10] px-4 pt-[env(safe-area-inset-top)] [&>*]:pointer-events-auto">
        <div className="flex h-[60px] items-center justify-between">
          <button className="t-body-m flex h-11 items-center gap-2 rounded-full bg-white px-4 font-semibold shadow-[0_2px_8px_rgba(0,0,0,0.06)]">
            <MapPin className="size-5" strokeWidth={1.6} />
            도쿄 • 시부야
          </button>
          <SearchCircle onClick={() => notify("검색은 곧 열려요")} />
        </div>
        <div className="flex w-max gap-2">
          <MapChip on={showFinds} onClick={() => setShowFinds((v) => !v)}>
            <Flag className="size-5" strokeWidth={1.6} />
            여행자 발견
          </MapChip>
          <MapChip on={near} onClick={() => setNear((v) => !v)}>
            가까운 매장
          </MapChip>
          <MapChip on={openOnly} onClick={() => setOpenOnly((v) => !v)}>
            영업중
          </MapChip>
        </div>
      </div>

      {/* 지도 출처 표기 */}
      <p
        className={`t-cap2 absolute left-5 z-[10] bottom-[calc(352px+env(safe-area-inset-bottom))] rounded-full bg-white/80 px-2`}
        style={{ color: C.sub }}
      >
        <a href="https://openfreemap.org" target="_blank" rel="noreferrer">
          OpenFreeMap
        </a>{" "}
        ©{" "}
        <a
          href="https://www.openmaptiles.org/"
          target="_blank"
          rel="noreferrer"
        >
          OpenMapTiles
        </a>{" "}
        ©{" "}
        <a
          href="https://www.openstreetmap.org/copyright"
          target="_blank"
          rel="noreferrer"
        >
          OpenStreetMap
        </a>
      </p>

      {/* 내 위치로 */}
      <IconBtn
        label="내 위치로"
        onClick={() => setLocate((n) => n + 1)}
        className={`absolute right-6 z-[10] bottom-[calc(352px+env(safe-area-inset-bottom))] bg-white shadow-[0_2px_8px_rgba(0,0,0,0.08)]`}
      >
        <Crosshair className="size-6" strokeWidth={1.6} />
      </IconBtn>

      {/* 매장 카드 레일 */}
      <div
        ref={rail}
        className="no-scrollbar absolute inset-x-0 z-[10] bottom-[calc(112px+env(safe-area-inset-bottom))] flex snap-x snap-mandatory scroll-px-5 gap-2 overflow-x-auto px-5"
        onScroll={(e) => {
          const w =
            (e.currentTarget.firstElementChild as HTMLElement | null)
              ?.offsetWidth ?? 200;
          const i = Math.round(e.currentTarget.scrollLeft / (w + 8));
          if (stores[i] && stores[i].id !== sel) go(stores[i].id, false);
        }}
      >
        {stores.map((s) => (
          <StoreCard key={s.id} s={s} />
        ))}
      </div>
    </div>
  );
}

function MapChip({
  on,
  onClick,
  children,
}: {
  on: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      onClick={onClick}
      aria-pressed={on}
      className="hit t-label flex h-9 items-center gap-1 rounded-full px-3 shadow-[0_2px_6px_rgba(0,0,0,0.04)] transition"
      style={
        on
          ? { background: C.gray, color: "#fff" }
          : { background: "#fff", color: C.sub }
      }
    >
      {children}
    </button>
  );
}

export function StoreThumb({
  s,
  className,
  big,
}: {
  s: Store;
  className?: string;
  big?: boolean;
}) {
  const src = big ? s.photo : (s.thumb ?? s.photo);
  if (src)
    return <img src={src} alt="" className={cn("object-cover", className)} />;
  return (
    <span
      className={cn("grid place-items-center", className)}
      style={{
        background: s.color === "#1E1E1E" ? "#3A3A40" : "#E5E5EA",
        color: s.color === "#1E1E1E" ? "#fff" : C.sub,
      }}
    >
      <StoreIcon className="size-6" strokeWidth={1.6} />
    </span>
  );
}

/**
 * 지도 매장 카드 — 트리플식 사진 위 카드 (11/30 확정).
 * 폭 200 · 사진 4:3(200×150) · 이름 16/600 · 정보 14 회색 · 총 높이 230.
 * 종류 칩은 사진 왼쪽 위, 길찾기는 사진 오른쪽 아래 동그라미(44). 카드를 누르면 상세로.
 */
function StoreCard({ s }: { s: Store }) {
  const { open, notify } = useApp();
  const walk = Math.max(1, Math.round(s.distance / 80));
  return (
    <div className="relative w-[200px] shrink-0 snap-start overflow-hidden rounded-2xl bg-white shadow-[0_4px_16px_rgba(0,0,0,0.06)]">
      <button
        onClick={() => open({ type: "store", id: s.id })}
        className="block w-full text-left"
      >
        <span className="relative block h-[150px] w-full">
          <StoreThumb s={s} big className="size-full" />
          <span
            className="t-cap2 absolute top-2 left-2 flex h-6 items-center rounded-full bg-white/90 px-2 font-semibold"
            style={{ color: C.ink }}
          >
            {s.kind}
          </span>
        </span>
        <span className="block p-4">
          <span className="block truncate text-[16px] leading-6 font-semibold">
            {s.name}
          </span>
          <span
            className="mt-1 flex h-5 gap-2 overflow-hidden text-[14px] leading-5 whitespace-nowrap"
            style={{ color: C.sub }}
          >
            <span style={{ color: s.open ? C.open : C.ter }}>
              {s.open ? "영업중" : "영업 종료"}
            </span>
            <span>{s.distance}m</span>
            <span className="tabular">{s.hours.split(" - ")[1]}까지</span>
          </span>
        </span>
      </button>
      <button
        aria-label={`${s.name} 길찾기`}
        onClick={() => notify(`${s.name}까지 도보 ${walk}분이에요`)}
        className="absolute top-[98px] right-2 grid size-11 place-items-center rounded-full text-white shadow-[0_2px_8px_rgba(0,0,0,0.16)]"
        style={{ background: C.gray }}
      >
        <Route className="size-5" strokeWidth={1.6} />
      </button>
    </div>
  );
}

/* ───────── 매장 상세 ───────── */
export function Store2({ id, z }: { id: string; z: number }) {
  const { close, tripProducts, open, notify, update } = useApp();
  const [showBought, setShowBought] = useState(false);
  const [addrCard, setAddrCard] = useState(false);
  const copyAddr = (t: string) => {
    navigator.clipboard?.writeText(t).catch(() => {});
    notify("일본어 주소를 복사했어요");
  };
  const s = STORES.find((x) => x.id === id);
  if (!s) return null;
  const here = tripProducts.filter((p) => p.storeIds.includes(s.id));
  const must = here.filter((p) => p.priority === "must");
  const mustLeft = must.filter((p) => !p.purchased);
  const maybeLeft = here.filter((p) => p.priority === "maybe" && !p.purchased);
  const bought = here.filter(
    (p) => p.purchased && (p.priority === "must" || p.priority === "maybe"),
  );
  const nearby = NEAR
    ? STORES.filter((x) => x.id !== s.id)
        .sort((a, b) => walkMin(s, a) - walkMin(s, b))
        .slice(0, 3)
    : STORES.filter((x) => x.id !== s.id).slice(0, 2);
  const mustCount = (id: string) =>
    tripProducts.filter(
      (p) => p.priority === "must" && !p.purchased && p.storeIds.includes(id),
    ).length;
  const buy = (p: Product) => {
    update(p.id, { purchased: !p.purchased });
    if (!p.purchased) {
      celebrateCarry();
      notify("캐리어에 담았어요");
    }
  };
  return (
    <motion.div
      className="pk fixed inset-0 overflow-y-auto"
      style={{ zIndex: z, background: C.bg }}
      initial={{ x: "100%" }}
      animate={{ x: 0 }}
      exit={{ x: "100%" }}
      transition={MOTION.page}
    >
      <div className="relative mx-auto w-full max-w-[480px]">
        <div className={cn("relative", s.photo ? "h-[364px]" : "h-[272px]")}>
          {s.photo ? (
            <StoreThumb s={s} big className="absolute inset-0 size-full" />
          ) : (
            <StoreSign s={s} />
          )}
          <header
            className="absolute inset-x-0 top-0 flex h-[60px] items-center justify-between px-5 pt-[env(safe-area-inset-top)]"
            style={{ boxSizing: "content-box" }}
          >
            <BackButton onClick={close} circle />
            <IconBtn
              label="공유"
              onClick={() => notify("링크를 복사했어요")}
              className="bg-white shadow-[0_2px_8px_rgba(0,0,0,0.06)]"
            >
              <Share2 className="size-5" strokeWidth={1.6} />
            </IconBtn>
          </header>
        </div>
        <div
          className="relative -mt-8 rounded-t-[32px] px-5 pt-8 pb-[calc(108px+env(safe-area-inset-bottom))]"
          style={{ background: C.bg }}
        >
          <div className="px-2">
            <h1 className="t-h3" style={{ fontWeight: 700 }}>
              {s.name}
            </h1>
            <p
              lang="ja"
              className="t-body-m"
              style={{ color: C.ter, fontWeight: 400 }}
            >
              {s.ja}
            </p>
            <div
              className="t-body-m mt-6 flex gap-2"
              style={{ color: C.sub, fontWeight: 500 }}
            >
              <MapPin className="mt-0.5 size-5 shrink-0" strokeWidth={1.6} />
              <div className="min-w-0">
                <p>{s.address}</p>
                {ADDR === "a" && s.jaAddress && (
                  <>
                    <p
                      lang="ja"
                      className="t-label mt-1"
                      style={{ color: C.ter, fontWeight: 400 }}
                    >
                      {s.jaAddress}
                    </p>
                    <div className="mt-2 flex gap-2">
                      <button
                        onClick={() => copyAddr(s.jaAddress!)}
                        className="hit t-cap2 flex h-9 items-center gap-1 rounded-full px-3 font-semibold"
                        style={{ background: C.line, color: C.ink }}
                      >
                        <Copy className="size-4" strokeWidth={1.6} /> 일본어
                        주소 복사
                      </button>
                      <button
                        onClick={() => setAddrCard(true)}
                        className="hit t-cap2 flex h-9 items-center gap-1 rounded-full px-3 font-semibold"
                        style={{ background: C.line, color: C.ink }}
                      >
                        <Maximize2 className="size-4" strokeWidth={1.6} /> 크게
                        보기
                      </button>
                    </div>
                  </>
                )}
                {ADDR === "b" && s.jaAddress && (
                  <button
                    onClick={() => setAddrCard(true)}
                    className="hit t-cap2 mt-2 flex h-9 items-center gap-1 rounded-full px-3 font-semibold"
                    style={{ background: C.line, color: C.ink }}
                  >
                    <Languages className="size-4" strokeWidth={1.6} /> 일본어
                    주소 보여주기
                  </button>
                )}
              </div>
            </div>
            <p
              className="t-body-m mt-3 flex items-center gap-2"
              style={{ fontWeight: 500 }}
            >
              <Clock
                className="size-5 shrink-0"
                strokeWidth={1.6}
                style={{ color: C.sub }}
              />
              <span
                className="t-label"
                style={{ color: s.open ? C.open : C.ter }}
              >
                {s.open ? "영업중" : "영업 종료"}
              </span>
              <span style={{ color: C.sub }}>{hoursLabel(s.hours)}</span>
            </p>
          </div>

          {/* 지도 핀 ♡ 숫자와 같은 기준: 아직 안 산 꼭 살래 */}
          <StoreSection
            title={
              <span className="flex items-center gap-1">
                <Heart
                  className="size-4"
                  style={{ color: C.pinkLine, fill: C.pink }}
                />
                {mustLeft.length
                  ? `남은 꼭 살래 ${mustLeft.length}개`
                  : "꼭 살래"}
              </span>
            }
            list={mustLeft}
            empty={
              must.length
                ? "이 매장의 꼭 살래를 다 샀어요"
                : "아직 이 매장에서 살 꼭 살래가 없어요"
            }
            onToggle={(p) => buy(p)}
            onOpen={(p) => open({ type: "product", id: p.id })}
          />
          {!must.length && <PopularHere s={s} />}
          {!!maybeLeft.length && (
            <StoreSection
              title={`고민 중인 상품 ${maybeLeft.length}개`}
              list={maybeLeft}
              onToggle={(p) => buy(p)}
              onOpen={(p) => open({ type: "product", id: p.id })}
            />
          )}
          {!!bought.length && (
            <section className="mt-6">
              <button
                onClick={() => setShowBought((v) => !v)}
                aria-expanded={showBought}
                className="t-label flex h-11 w-full items-center gap-1 px-2"
                style={{ color: C.sub }}
              >
                여기서 산 상품 {bought.length}개
                <ChevronDown
                  className="size-4 transition"
                  strokeWidth={1.6}
                  style={{ rotate: showBought ? "180deg" : "0deg" }}
                />
              </button>
              {showBought && (
                <StoreSection
                  list={bought}
                  onToggle={(p) => buy(p)}
                  onOpen={(p) => open({ type: "product", id: p.id })}
                  dim
                />
              )}
            </section>
          )}

          <h2 className="t-body-m mt-8 px-2 font-semibold">
            같이 들르기 좋은 근처 가게
          </h2>
          {NEAR === "a" ? (
            <div className="no-scrollbar -mx-5 mt-3 flex snap-x snap-mandatory scroll-px-5 gap-2 overflow-x-auto px-5">
              {nearby.map((n) => (
                <button
                  key={n.id}
                  onClick={() => open({ type: "store", id: n.id })}
                  className="w-[160px] shrink-0 snap-start overflow-hidden rounded-2xl bg-white text-left"
                >
                  <StoreThumb s={n} big className="h-[120px] w-full" />
                  <span className="block p-3">
                    <span className="t-label block truncate font-semibold">
                      {n.name}
                    </span>
                    <span
                      className="t-cap2 mt-1 flex h-4 items-center gap-2"
                      style={{ color: C.sub }}
                    >
                      도보 {walkMin(s, n)}분
                      {!!mustCount(n.id) && (
                        <span
                          className="flex items-center gap-0.5 font-semibold"
                          style={{ color: C.ink }}
                        >
                          <Heart
                            className="size-3"
                            style={{ color: C.pinkLine, fill: C.pink }}
                          />
                          {mustCount(n.id)}
                        </span>
                      )}
                    </span>
                  </span>
                </button>
              ))}
            </div>
          ) : (
            <ul className="mt-3 flex flex-col gap-2">
              {nearby.map((n) => (
                <li key={n.id}>
                  <button
                    onClick={() => open({ type: "store", id: n.id })}
                    className="flex h-[92px] w-full items-center gap-4 rounded-2xl bg-white pr-3 pl-4 text-left"
                  >
                    <StoreThumb
                      s={n}
                      className="h-[68px] w-[72px] shrink-0 rounded-md"
                    />
                    <span className="min-w-0 flex-1">
                      <span className="t-label line-clamp-2 font-semibold">
                        {n.name}
                      </span>
                      <span
                        className="t-cap mt-1 flex items-center gap-2"
                        style={{ color: C.ter }}
                      >
                        {NEAR === "b"
                          ? `여기서 도보 ${walkMin(s, n)}분`
                          : `${n.distance}m | 여기서 도보 ${Math.max(1, Math.round(Math.abs(n.distance - s.distance) / 80) + 1)}분`}
                        {NEAR === "b" && !!mustCount(n.id) && (
                          <span
                            className="flex items-center gap-0.5 font-semibold"
                            style={{ color: C.ink }}
                          >
                            <Heart
                              className="size-3"
                              style={{ color: C.pinkLine, fill: C.pink }}
                            />
                            {mustCount(n.id)}
                          </span>
                        )}
                      </span>
                    </span>
                    <ChevronRight className="size-5" strokeWidth={1.6} />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
        <div className="fixed inset-x-0 bottom-0 z-10">
          <div
            className="mx-auto max-w-[480px] px-5 pt-4 pb-[max(34px,env(safe-area-inset-bottom))]"
            style={{
              background: `linear-gradient(to top, ${C.bg} 76%, transparent)`,
            }}
          >
            <PillButton
              onClick={() =>
                notify(
                  `${s.name}까지 도보 ${Math.max(1, Math.round(s.distance / 80))}분이에요`,
                )
              }
            >
              길 찾기
            </PillButton>
          </div>
        </div>
      </div>
      {/* 화면 전체 기준으로 가운데에 오도록 body에 띄움(상세 화면은 움직임 때문에 기준이 바뀜) */}
      {createPortal(
        <AnimatePresence>
          {addrCard && s.jaAddress && (
            <CenterCard
              label="택시 기사나 점원에게 이 화면을 보여주세요"
              onClose={() => setAddrCard(false)}
            >
              <p
                className="t-label mt-4"
                style={{ color: C.sub, fontWeight: 400 }}
              >
                이 주소로 가 주세요
              </p>
              <p
                lang="ja"
                className="mt-1 text-[16px] leading-6 font-semibold"
                style={{ color: C.sub }}
              >
                この住所までお願いします
              </p>
              <p
                lang="ja"
                className="mt-6 text-[28px] leading-9 font-bold tracking-[-0.01em]"
              >
                {s.ja}
              </p>
              <p lang="ja" className="mt-2 text-[20px] leading-8 font-semibold">
                {s.jaAddress}
              </p>
              <button
                onClick={() => copyAddr(s.jaAddress!)}
                className="t-body-m mt-8 flex h-11 w-full items-center justify-center gap-2 rounded-full font-semibold"
                style={{ background: C.line }}
              >
                <Copy className="size-5" strokeWidth={1.6} /> 일본어 주소 복사
              </button>
            </CenterCard>
          )}
        </AnimatePresence>,
        document.body,
      )}
    </motion.div>
  );
}

function StoreSection({
  title,
  list,
  empty,
  onToggle,
  onOpen,
  dim,
}: {
  title?: ReactNode;
  list: Product[];
  empty?: string;
  onToggle: (p: Product) => void;
  onOpen: (p: Product) => void;
  dim?: boolean;
}) {
  return (
    <section className={title ? "mt-8" : "mt-1"}>
      {title && <h2 className="t-body-m px-2 font-semibold">{title}</h2>}
      <ul className={cn("flex flex-col gap-2", title && "mt-3")}>
        <AnimatePresence initial={false}>
          {list.map((p) => (
            <motion.li
              key={p.id}
              layout
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0, height: 0 }}
              transition={MOTION.standard}
              className="flex h-[92px] items-center gap-4 overflow-hidden rounded-2xl bg-white pr-4 pl-4"
            >
              <button
                onClick={() => onOpen(p)}
                className={cn(
                  "flex min-w-0 flex-1 items-center gap-6 text-left",
                  dim && "opacity-50",
                )}
              >
                <span className="grid size-[72px] shrink-0 place-items-center">
                  <ProductImg p={p} className="max-h-[72px] max-w-[72px]" />
                </span>
                <span className="min-w-0">
                  <span
                    className={cn(
                      "t-label line-clamp-2",
                      dim && "line-through",
                    )}
                  >
                    {p.name}
                  </span>
                  <Price yen={p.price} size="s" className="mt-1" />
                </span>
              </button>
              {/* 구매 체크: 네모 체크 상자 + '샀어요' 글자 (라디오처럼 보이지 않게) */}
              <button
                role="checkbox"
                aria-checked={p.purchased}
                aria-label={`${p.name} 샀어요`}
                onClick={() => onToggle(p)}
                className="hit flex shrink-0 flex-col items-center gap-1"
              >
                <span
                  className="grid size-6 place-items-center rounded-[6px] transition"
                  style={
                    p.purchased
                      ? { background: C.btn }
                      : { boxShadow: `inset 0 0 0 2px ${C.g4}` }
                  }
                >
                  {p.purchased && (
                    <Check className="size-4 text-white" strokeWidth={2.4} />
                  )}
                </span>
                <span
                  className="t-cap2"
                  style={{ color: p.purchased ? C.ink : C.ter }}
                >
                  샀어요
                </span>
              </button>
            </motion.li>
          ))}
        </AnimatePresence>
        {!list.length && empty && (
          <li className="t-label px-2 py-4" style={{ color: C.ter }}>
            {empty}
          </li>
        )}
      </ul>
    </section>
  );
}

/** 사진 없는 매장: 일본어 이름을 간판처럼 크게 — 현지에서 간판 찾기 (11/30 확정) */
function StoreSign({ s }: { s: Store }) {
  return (
    <div
      className="absolute inset-0 flex flex-col items-center justify-center gap-2 pb-8"
      style={{ background: "#EDEDED" }}
    >
      <span
        lang="ja"
        className="rounded-xl bg-white px-6 py-3 text-[32px] leading-10 font-bold tracking-[0.08em]"
        style={{ color: C.ink, boxShadow: "inset 0 0 0 2px #111" }}
      >
        {s.ja}
      </span>
      <span className="t-label" style={{ color: C.sub }}>
        {s.kind} · {s.area}
      </span>
    </div>
  );
}

/** 꼭 살래가 없을 때: 여행자들이 이 매장에서 많이 고른 상품 + 담기(꼭 살래로) (11/30 확정) */
function PopularHere({ s }: { s: Store }) {
  const { tripProducts, addProducts, trip, notify } = useApp();
  const have = new Set(tripProducts.map((p) => p.name));
  const list = CATALOG.filter(
    (c) => c.storeIds.includes(s.id) && !have.has(c.name),
  )
    .sort((a, b) => b.pickRate - a.pickRate)
    .slice(0, 3);
  if (!list.length) return null;
  return (
    <section className="mt-2">
      <p className="t-label px-2" style={{ color: C.sub, fontWeight: 400 }}>
        여행자들이 여기서 많이 고른 상품이에요
      </p>
      <ul className="mt-3 flex flex-col gap-2">
        {list.map((c) => (
          <li
            key={c.id}
            className="flex h-[92px] items-center gap-4 rounded-2xl bg-white pr-4 pl-4"
          >
            <span className="grid size-[72px] shrink-0 place-items-center">
              <ProductImg
                p={c as Product}
                className="max-h-[72px] max-w-[72px]"
              />
            </span>
            <span className="min-w-0 flex-1">
              <span className="t-label line-clamp-2">{c.name}</span>
              <span className="t-cap2 mt-1 block" style={{ color: C.ter }}>
                여행자 {c.pickRate}%가 골랐어요
              </span>
            </span>
            <button
              onClick={() => {
                addProducts([
                  {
                    ...c,
                    id: `${c.id}-${Date.now()}`,
                    tripId: trip.id,
                    priority: "must",
                    favorite: true,
                    memo: "",
                    purchased: false,
                  },
                ]);
                notify("꼭 살래에 담았어요");
              }}
              className="t-label h-9 shrink-0 rounded-full px-4 font-semibold text-white hit"
              style={{ background: C.btn }}
            >
              담기
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}
