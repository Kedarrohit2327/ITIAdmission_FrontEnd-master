import React from "react";
import LatestNotifications from "./LatestNotifications";
import DownloadsList from "./DownloadsList";
import MarqueeNotifications from "./MarqueeNotifications";
import RelatedVideo from "./RelatedVideo";
import RelatedWebsites from "./RelatedWebsites";
import BlueStatsGrid from"../public/BlueStatsGrid";
export default function UnifiedNotificationsHub() {
  return (
    <div className="p-4 w-full">
      {/* Row 1: First 3 cards in one line */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
        <LatestNotifications />
        <DownloadsList />
        <MarqueeNotifications />
      </div>

      {/* Row 2: Videos + Websites */}
     
      
          <RelatedVideo />
      
      

    <div>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-6">
        {/* Left side - 1/3 width */}
         <div className="md:col-span-2">
        
          <RelatedWebsites />
        </div>
        <div className="md:col-span-1">
        {/* Right side - 2/3 width */}
       
          <BlueStatsGrid />
        </div>
      </div>
    </div>
    </div>
   
  );
}