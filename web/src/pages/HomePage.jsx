import { Link } from "react-router-dom";


function HomePage() {
    
    return(
        <>
            <div className="bienvenida">
                <div className="texto">
                    <h1>Bienvenidos a SpotiFAI</h1>
                    <p>
                        Descubrí nuestra página dedicada a la música. Aquí encontrarás todo lo que necesitas para disfrutar de tus canciones favoritas, con cualquier varidad que desees. ¡Sumergite en el sonido y encuentra tu playlist favorita!
                    </p>
                    <Link to="/playlists" className="boton-primario">
                        Nuestras playlists
                    </Link>
                </div>
                <div className="imagen">
                    <img src="/img/ImagenPortada.png" alt="Logo SpotiFAI" />
                </div>
            </div>
        
            <div className="intermedio">
                <h2>Descubrí las funcionalidades</h2>
            </div>
    
            <div className="gifs">
                
                <div className="gif1">
                    <img src="/gifs/1.gif" style={{ width: "100%", maxWidth: "500px", maxHeight: "300px" }} alt="Logo SpotiFAI" />
                    <p>Explora nuestra colección y encuentra <br />canciones en todo momento. Ya sea que <br />busques tus clásicos favoritos o nuevas, <br />aquí hay algo para todos.</p>
                    
                </div>
                <div className="gif2">
                    <img src="/gifs/2.gif" style={{ width: "100%", maxWidth: "500px", maxHeight: "300px" }} alt="Logo SpotiFAI" />
                    <p>Puedes conocer la popularidad de tu<br /> canción favorita y algunos datos extra como<br /> su duración o en que álbum se encuentra.</p>
                </div>
                <div className="gif3">
                    <img src="/gifs/3.gif" style={{ width: "100%", minWidth: "200px", maxHeight: "300px" }} alt="Logo SpotiFAI" />
                    <p>En nuestra plataforma, tienes la opción<br /> de reproducir fragmentos de canciones<br /> para que puedas disfrutar de momentos <br />específicos que más te gusten.</p>
                </div>
                
            </div>
        
        </>
    );
}

export default HomePage;