import Announcements from "../../components/public/Announcements"
import MinistersProfile from "../../components/public/MinistersProfile"
import UnifiedNotificationsHub from "../../components/public/UnifiedNotificationsHub"

// import Notifications from "../../components/public/Notifications"
// import LatestUpdates from "../../components/public/LatestUpdates"
// import RelatedVideos from "../../components/public/RelatedVideos";
// import EducationOpportunities from "../../components/public/EducationOpportunities";
// import EmploymentOpportunities from "../../components/public/EmploymentOpportunities";
// import EntrepreneurshipOpportunities from "../../components/public/EntrepreneurshipOpportunities";
// import SuccessStories from "../../components/public/SuccessStories";
// import AuthCard from "../../components/public/AuthCard";

export default function HomePage() {
    return (
        <>
            <Announcements />
            <MinistersProfile />
            <UnifiedNotificationsHub />
             
             
            {/* <div className="max-w-full mx-auto px-4 py-2">
                <div className="grid grid-cols-1 gap-4 md:grid-cols-12">
                    <div className="col-span-1 md:col-span-3">
                        <Notifications />
                    </div>

                    <div className="col-span-1 md:col-span-5">
                        <LatestUpdates />
                    </div>

                    <div className="col-span-1 md:col-span-4">
                        <AuthCard />
                    </div>
                </div>
            </div> */}
            {/* <ButtonShowcase /> */}
            {/* <RelatedVideos />
            <SuccessStories />
            <EducationOpportunities />
            <EmploymentOpportunities />
            <EntrepreneurshipOpportunities /> */}
        </>
    );
}
