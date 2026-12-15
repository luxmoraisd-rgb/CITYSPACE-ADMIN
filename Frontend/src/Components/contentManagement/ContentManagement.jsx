import { Box, Tab, Tabs, Typography } from "@mui/material";
import LocationOnOutlinedIcon from "@mui/icons-material/LocationOnOutlined";
import { Link, Navigate, useLocation } from "react-router-dom";
import Banner from "../Banner/Banner.jsx";
import Categories from "../Categories/Categories.jsx";
import HomepageSection from "../HomePage/Homepage.jsx";
import "./ContentManagement.css";

const basePath = "/admin/dashboard/content-management";

const contentPages = [
  { label: "Banner", path: `${basePath}/banner` },
  { label: "Categories", path: `${basePath}/categories` },
  { label: "Homepage Sections", path: `${basePath}/homepage-sections` },
];

function ContentManagement() {
  const { pathname } = useLocation();
  const page = pathname.split("/").filter(Boolean).pop();

  if (page === "content-management") {
    return <Navigate to={`${basePath}/homepage-sections`} replace />;
  }

  let content;
  switch (page) {
    case "banner":
      content = <Banner />;
      break;
    case "categories":
      content = <Categories />;
      break;
    case "homepage-sections":
      content = <HomepageSection />;
      break;
    default:
      return <Navigate to={`${basePath}/homepage-sections`} replace />;
  }

  return (
    <Box className="content-management">
      <Box component="header" className="content-management-topbar">
        <Box className="content-management-location">
          <LocationOnOutlinedIcon aria-hidden="true" />
          <Typography>Tamilnadu</Typography>
        </Box>

        <Tabs
          value={pathname}
          className="content-management-navigation"
          variant="scrollable"
          scrollButtons="auto"
          aria-label="Content management pages"
        >
          {contentPages.map(({ label, path }) => (
            <Tab
              key={path}
              component={Link}
              to={path}
              value={path}
              label={label}
            />
          ))}
        </Tabs>
      </Box>

      <Box className="content-management-page">{content}</Box>
    </Box>
  );
}

export default ContentManagement;
