import React from "react";

const Title = ({
  title1,
  title2,
  titleStyles,
  title2Styles,
  paraStyles,
  para,
}) => {
  return <div className={titleStyles}>
    {title1 && <span className="eyebrow mb-2">{title1}</span>}
    <div className="flex flex-col xl:flex-row xl:justify-between">
        <h1 className={`${title2Styles} capitalize`}>{title2}</h1>
        <p className={`${paraStyles} max-w-lg xl:place-self-end xl:relative xl:bottom-3`}>{para ? para : "Self-drive cars from local agencies, with the full price shown before you book."}</p>
    </div>
  </div>;
};

export default Title;
