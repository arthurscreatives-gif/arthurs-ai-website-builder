import { ArrowRight, Leaf, Play } from 'lucide-react'

export function WebsitePreview() {
  return (
    <div className="tv-wrap" aria-label="Website TV concept preview">
      <div className="tv-glow" aria-hidden="true" />
      <div className="television">
        <div className="screen">
          <div className="preview-site">
            <div className="preview-nav">
              <span className="preview-logo">
                <Leaf aria-hidden="true" size={12} />
                Grove
              </span>
              <div className="preview-links" aria-hidden="true">
                <span>Story</span>
                <span>Menu</span>
                <span>Visit</span>
              </div>
              <span className="preview-menu" aria-hidden="true">
                Menu
              </span>
            </div>
            <div className="preview-content">
              <p>Seasonal kitchen</p>
              <h2>Food grown close, served with care.</h2>
              <span className="preview-cta">
                Discover Grove
                <ArrowRight aria-hidden="true" size={10} />
              </span>
            </div>
            <div className="preview-orb" aria-hidden="true">
              <span />
            </div>
          </div>
        </div>

        <div className="tv-controls">
          <div className="now-playing">
            <span className="play-dot">
              <Play aria-hidden="true" size={9} fill="currentColor" />
            </span>
            <div>
              <small>Now showing</small>
              <strong>Grove Kitchen</strong>
            </div>
          </div>
          <div className="channel-buttons" aria-label="Preview channels">
            <span>01</span>
            <span>02</span>
            <span>03</span>
          </div>
        </div>
      </div>
      <div className="tv-stand" aria-hidden="true" />
    </div>
  )
}
