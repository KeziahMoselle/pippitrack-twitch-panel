import { Tabs, TabList, Tab, TabPanels, TabPanel } from "./components/Tabs";
import { useEffect, useState } from "react";
import BestPerformance from "./components/BestPerformance";
import RecentScores from "./components/RecentScores";
import PinnedScores from './components/PinnedScores'
import Profile from './components/Profile'
import getConfig from "./libs/getConfig";
import { FiAward, FiHeart, FiUser } from 'react-icons/fi'
import modeOsu from './assets/modes/mode-osu.png'
import modeTaiko from './assets/modes/mode-taiko.png'
import modeFruits from './assets/modes/mode-fruits.png'
import modeMania from './assets/modes/mode-mania.png'

const MODE_ICONS = {
  osu: modeOsu,
  taiko: modeTaiko,
  fruits: modeFruits,
  mania: modeMania,
}

function App() {
  const [tabIndex, setTabIndex] = useState(1);
  const [isLoading, setIsLoading] = useState(true)
  const [config, setConfig] = useState(null)

  useEffect(() => {
    loadConfig()
  }, [])

  async function loadConfig() {
    try {
      const config = await getConfig()
      setConfig(config)
    } catch (error) {
      console.error('PippiTrack error getting config', error)
    } finally {
      setIsLoading(false)
    }
  }

  function handleTabsChange(index) {
    setTabIndex(index);
  };

  if (!config || isLoading) {
    return (
      <div className="flex justify-center">
        <div className="loading" />
      </div>
    )
  }

  if (!config || !isLoading) {
    <div className="flex justify-center">
      <p>Sorry there was an error.</p>
    </div>
  }

  return (
    <div className="app">
      <Tabs index={tabIndex} onChange={handleTabsChange}>
        <TabList>
          <Tab className="tab">
            <FiHeart className="tab-icon tab-icon-heart h-5 w-5" fill={`${tabIndex === 0 ? '#FFFFFF': ''}`} />
            Pinned
          </Tab>
          <Tab className="tab">
            <FiAward className="tab-icon tab-icon-award h-5 w-5" fill={`${tabIndex === 1 ? '#FFFFFF': ''}`} />
            Best
          </Tab>
          <Tab className="tab">
            <img
              className="tab-icon tab-mode-icon"
              src={MODE_ICONS[config.mode] || modeOsu}
              alt={config.mode || 'osu'}
            />
            Recent
          </Tab>
          <Tab className="tab">
            <img
              className="tab-icon tab-icon-user tab-avatar"
              src={`https://a.ppy.sh/${config.id}`}
              alt=""
              onError={(e) => {
                e.target.style.display = 'none'
                e.target.nextSibling.style.display = ''
              }}
            />
            <FiUser
              className="tab-icon tab-icon-user h-5 w-5"
              style={{ display: 'none' }}
              fill={`${tabIndex === 3 ? '#FFFFFF' : ''}`}
            />
            Profile
          </Tab>
        </TabList>

        <TabPanels>
          <TabPanel className="py-8 px-4">
            <PinnedScores config={config}/>
          </TabPanel>
          <TabPanel>
            <BestPerformance config={config}/>
          </TabPanel>
          <TabPanel className="py-8 px-4">
            <RecentScores config={config}/>
          </TabPanel>
          <TabPanel>
            <Profile config={config}/>
          </TabPanel>
        </TabPanels>
      </Tabs>
    </div>
  );
}

export default App;
