import { useTranslation } from "react-i18next";
import { useAuth } from "../context/AuthContext"
import { Navigate } from "react-router-dom";
import { PopularCountries } from "../components/PopularCountries";

export default function Home() {
  const { t } = useTranslation();
  const { user, loading, openSignIn } = useAuth();

  return (
    loading ? null : user ?
      <Navigate to="/countries" replace /> :
      <>
        <section className="box hero">
          <div>
            <h1>{t('home.heroTitle')}</h1>
            <p>{t('home.heroText')}</p>
            <button onClick={openSignIn} className="fill">{t('home.getStarted')}</button>
          </div>
          <div className="pass">
            <div className="l">
              <span className="av" style={{ display: "block", marginBottom: 6, width: 44, height: 44 }}></span>
              <i></i>
              <i style={{ width: "70%" }}></i>
              <i></i>
            </div>
            <div className="r">
              <span className="stamp">DE</span>
              <span className="stamp wish">JP</span>
              <span className="stamp add">+</span>
              <span className="stamp add">+</span>
            </div>
          </div>
        </section>

        <section className="box feat">
          <h2>{t('home.featTitle')}</h2>
          <div className="g">
            <div className="it">
              <span className="stamp sm">OK</span>
              <div><b>{t('home.stampTitle')}</b><br /><small>{t('home.stampSub')}</small></div>
            </div>
            <div className="it">
              <span className="ico">☺</span>
              <div><b>{t('home.followTitle')}</b><br /><small>{t('home.followSub')}</small></div>
            </div>
            <div className="it">
              <span className="ico">☰</span>
              <div><b>{t('home.listsTitle')}</b><br /><small>{t('home.listsSub')}</small></div>
            </div>
          </div>
        </section>

        <PopularCountries />
      </>
  )
}