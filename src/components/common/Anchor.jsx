import { Link } from "react-router-dom";

function Anchor({ text, linkText, linkHref, className }) {
    return (
        <div className={className}>
            <p>{text}{" "}<Link to={linkHref}>{linkText}</Link></p>
        </div>   
    );
}

export default Anchor;