// src/components/common/IconMap.jsx

import {
  RiFolder2Fill, RiCodeBoxFill, RiBrushFill, RiBookFill,
  RiRocketFill, RiMicroscopeFill, RiLightbulbFill, RiMusicFill,
  RiHeartFill, RiGlobeFill, RiStarFill, RiFireFill,
  RiCameraFill, RiBriefcaseFill, RiGamepadFill, RiLeafFill,
  RiPaletteFill, RiFilmFill, RiFootballFill, RiMoneyDollarCircleFill,
  RiShieldFill, RiToolsFill, RiBarChartFill, RiSearchFill,
  RiGraduationCapFill, RiBuildingFill, RiFlashlightFill,
  RiArticleLine, RiFilePdf2Fill, RiLinkM, RiLinkedinFill,
  RiFileTextFill, RiDatabase2Fill, RiMailFill, RiCloudFill, RiVideoFill,
  RiHeadphoneFill, RiLineChartFill, RiNewspaperFill,
} from "react-icons/ri";
import {
  FaJsSquare, FaPinterestSquare, FaPython, FaRedditAlien,
  FaRegImage, FaStackOverflow,
} from "react-icons/fa";
import { FaMapLocationDot, FaSquareDribbble } from "react-icons/fa6";
import { IoLogoReact } from "react-icons/io5";
import { SiGithub, SiGoogle, SiReactquery, SiYoutube } from "react-icons/si";
import { BsRobot } from "react-icons/bs";
import { PiFigmaLogoFill } from "react-icons/pi";

export const COLLECTION_ICONS = {
  // Defaults
  GoFileDirectoryFill: <RiFolder2Fill />,
  folder: <RiFolder2Fill />,
  // Tech
  code:    <RiCodeBoxFill />,
  robot:   <BsRobot />,
  javascript: <FaJsSquare />,
  python:  <FaPython />,
  react:   <IoLogoReact />,
  "react-query": <SiReactquery />,
  flash:   <RiFlashlightFill />,
  search:  <RiSearchFill />,
  chart:   <RiBarChartFill />,
  analytics: <RiLineChartFill />,
  tools:   <RiToolsFill />,
  shield:  <RiShieldFill />,
  database: <RiDatabase2Fill />,
  cloud:   <RiCloudFill />,
  // Knowledge
  book:    <RiBookFill />,
  article: <RiArticleLine />,
  document: <RiFileTextFill />,
  news:    <RiNewspaperFill />,
  pdf:     <RiFilePdf2Fill />,
  school:  <RiGraduationCapFill />,
  science: <RiMicroscopeFill />,
  idea:    <RiLightbulbFill />,
  // Platforms
  link:    <RiLinkM />,
  linkedin: <RiLinkedinFill />,
  google:  <SiGoogle />,
  youtube: <SiYoutube />,
  github:  <SiGithub />,
  reddit:  <FaRedditAlien />,
  stackoverflow: <FaStackOverflow />,
  pinterest: <FaPinterestSquare />,
  dribbble: <FaSquareDribbble />,
  figma:   <PiFigmaLogoFill />,
  image:   <FaRegImage />,
  map:     <FaMapLocationDot />,
  // Creative
  design:  <RiBrushFill />,
  palette: <RiPaletteFill />,
  camera:  <RiCameraFill />,
  film:    <RiFilmFill />,
  music:   <RiMusicFill />,
  video:   <RiVideoFill />,
  audio:   <RiHeadphoneFill />,
  // Life
  heart:   <RiHeartFill />,
  leaf:    <RiLeafFill />,
  game:    <RiGamepadFill />,
  sport:   <RiFootballFill />,
  // Business
  work:    <RiBriefcaseFill />,
  money:   <RiMoneyDollarCircleFill />,
  build:   <RiBuildingFill />,
  // Misc
  globe:   <RiGlobeFill />,
  rocket:  <RiRocketFill />,
  star:    <RiStarFill />,
  fire:    <RiFireFill />,
  email:   <RiMailFill />,
};

export const getIcon = (key) =>
  COLLECTION_ICONS[key] || COLLECTION_ICONS["GoFileDirectoryFill"];

export const ICON_OPTIONS = Object.keys(COLLECTION_ICONS).filter(
  (k) => k !== "GoFileDirectoryFill" // deduplicate the alias
).concat(["GoFileDirectoryFill"]).reverse();