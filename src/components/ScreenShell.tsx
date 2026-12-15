import React, { useEffect, useRef } from 'react';
import { COLORS } from '../state/gameLogic';
import {
  CoffeeButton,
  CoffeeProgressBar,
  IzheimanLogo,
  ModalSheet,
  ToastBanner,
} from './CoffeePrimitives';
import { IconHome } from './Icons';
import { ShaderBackground } from './ShaderBackground';
import { useLanguage } from '../state/LanguageContext';

export function ScreenShell({
  title,
  direction,
  homeLabel,
  onHome,
  toast,
  isRouting = false,
  routingProgress = 1,
  scrollRef,
  headerExtra,
  children,
}: {
  title?: string;
  direction?: 'rtl' | 'ltr';
  homeLabel?: string;
  onHome?: () => void;
  toast: string | null;
  isRouting?: boolean;
  routingProgress?: number;
  scrollRef?: React.RefObject<HTMLDivElement | null>;
  headerExtra?: React.ReactNode;
  children: React.ReactNode;
}) {
  const { direction: appDirection, t } = useLanguage();
  const activeDirection = direction ?? appDirection;
  const internalScrollRef = useRef<HTMLDivElement | null>(null);
  const activeScrollRef = scrollRef ?? internalScrollRef;

  useEffect(() => {
    if (activeScrollRef.current) {
      activeScrollRef.current.scrollTop = 0;
    }
  }, [title, activeScrollRef]);

  return (
    <div className="coffee-shell">
      <ShaderBackground />
      <div className="coffee-scroll" ref={activeScrollRef}>
        <div className="coffee-frame">
          {title && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              <header
                className="coffee-panel anim-reveal"
                dir={activeDirection}
                style={{
                  padding: '9px 12px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '10px',
                }}
              >
                <IzheimanLogo width={48} />
                <h1
                  style={{
                    margin: 0,
                    flex: 1,
                    fontSize: 'clamp(19px, 4.8vw, 22px)',
                    fontWeight: 700,
                    color: COLORS.RED,
                    lineHeight: 1.2,
                  }}
                >
                  {t(title)}
                </h1>
                {onHome && (
                  <CoffeeButton
                    onClick={onHome}
                    style={{
                      minHeight: '40px',
                      padding: '7px 12px',
                      fontSize: '14.5px',
                      borderRadius: '999px',
                      whiteSpace: 'nowrap',
                    }}
                  >
                    <IconHome size={16} color={COLORS.RED} />
                    <span>{homeLabel ?? t('الرئيسية')}</span>
                  </CoffeeButton>
                )}
              </header>
              {headerExtra}
            </div>
          )}
          <main className="coffee-column" dir={activeDirection}>{children}</main>
        </div>
      </div>

      {isRouting && (
        <ModalSheet title={t('لحظة من فضلك')} branded>
          <CoffeeProgressBar value={routingProgress} max={1} height={8} />
        </ModalSheet>
      )}

      <ToastBanner message={toast} />
    </div>
  );
}
