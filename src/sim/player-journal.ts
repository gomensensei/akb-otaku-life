import { command, ENGINE_VERSION, JOURNAL_147_VERSION, JOURNAL_146_VERSION, JOURNAL_145_VERSION, JOURNAL_144_VERSION, JOURNAL_143_VERSION, JOURNAL_142_VERSION, JOURNAL_141_VERSION, JOURNAL_140_VERSION, JOURNAL_139_VERSION, JOURNAL_138_VERSION, JOURNAL_137_VERSION, JOURNAL_136_VERSION, JOURNAL_135_VERSION, JOURNAL_134_VERSION, JOURNAL_133_VERSION, JOURNAL_132_VERSION, JOURNAL_131_VERSION, JOURNAL_130_VERSION, JOURNAL_129_VERSION, JOURNAL_128_VERSION, JOURNAL_127_VERSION, JOURNAL_126_VERSION, PREVIOUS_GROWTH_125_ENGINE_VERSION, type Session } from './engine';

/** Start at the player's current page, including after a chapter's recorded prelude. */
export function beginPlayerJournal(game:Session):Session{
  if(game.state.ended)return game;
  const g=(game.state.version===JOURNAL_147_VERSION || game.state.version===JOURNAL_146_VERSION || game.state.version===JOURNAL_145_VERSION || game.state.version===JOURNAL_144_VERSION || game.state.version===JOURNAL_143_VERSION || game.state.version===JOURNAL_142_VERSION || game.state.version===JOURNAL_141_VERSION || game.state.version===JOURNAL_140_VERSION || game.state.version===JOURNAL_139_VERSION || game.state.version===JOURNAL_138_VERSION || game.state.version===JOURNAL_137_VERSION || game.state.version===JOURNAL_136_VERSION || game.state.version===JOURNAL_135_VERSION || game.state.version===JOURNAL_134_VERSION || game.state.version===JOURNAL_133_VERSION || game.state.version===JOURNAL_132_VERSION)?(game.state.annual?game:command(game,{type:'beginJournal'})):beginPrior(game);
  const crossed=g.state.version===JOURNAL_132_VERSION?command(g,{type:'continueCrossings'}):g;
  const supper=crossed.state.version===JOURNAL_133_VERSION?command(crossed,{type:'continueSupper'}):crossed;
  const generation=supper.state.version===JOURNAL_134_VERSION?command(supper,{type:'continueGeneration'}):supper;
  const regions=generation.state.version===JOURNAL_135_VERSION?command(generation,{type:'continueRegions'}):generation;
  const attachments=regions.state.version===JOURNAL_136_VERSION?command(regions,{type:'continueAttachments'}):regions;
  const friends=attachments.state.version===JOURNAL_137_VERSION?command(attachments,{type:'continueOldFriends'}):attachments;
  const shifts=friends.state.version===JOURNAL_138_VERSION?command(friends,{type:'continueLostShifts'}):friends;
  const scenes=shifts.state.version===JOURNAL_139_VERSION?command(shifts,{type:'continuePersonalScenes'}):shifts;
  const later=scenes.state.version===JOURNAL_140_VERSION?command(scenes,{type:'continueLaterPages'}):scenes;
  const errands=later.state.version===JOURNAL_141_VERSION?command(later,{type:'continueErrandPages'}):later;
  const choices=errands.state.version===JOURNAL_142_VERSION?command(errands,{type:'continueChoicePages'}):errands;
  const responses=choices.state.version===JOURNAL_143_VERSION?command(choices,{type:'continueResponsePages'}):choices;
  const appointments=responses.state.version===JOURNAL_144_VERSION?command(responses,{type:'continueAppointmentPages'}):responses;
  const paired=appointments.state.version===JOURNAL_145_VERSION?command(appointments,{type:'continuePairedYears'}):appointments;
  const light=paired.state.version===JOURNAL_146_VERSION?command(paired,{type:'continueLightYears'}):paired;
  return light.state.version===JOURNAL_147_VERSION?command(light,{type:'continueRememberedYears'}):light;
}
function beginPrior(game: Session): Session {
  if (game.state.ended) return game;
  if (game.state.annual) {
    const story = game.state.version===JOURNAL_126_VERSION ? command(game,{type:'continueStory'}) : game;
    const years = story.state.version===JOURNAL_127_VERSION ? command(story,{type:'continueYears'}) : story;
    const origins=years.state.version===JOURNAL_128_VERSION ? command(years,{type:'continueOrigins'}) : years;
    const paths=origins.state.version===JOURNAL_129_VERSION ? command(origins,{type:'continueFanPaths'}) : origins;
    const everyday=paths.state.version===JOURNAL_130_VERSION ? command(paths,{type:'continueEveryday'}) : paths;
    return everyday.state.version===JOURNAL_131_VERSION ? command(everyday,{type:'continueExperiences'}) : everyday;
  }
  if (game.state.version===JOURNAL_131_VERSION)return command(command(game,{type:'beginJournal'}),{type:'continueExperiences'});
  if (game.state.version !== ENGINE_VERSION && game.state.version !== JOURNAL_130_VERSION && game.state.version !== JOURNAL_129_VERSION && game.state.version !== JOURNAL_128_VERSION && game.state.version !== JOURNAL_127_VERSION && game.state.version !== PREVIOUS_GROWTH_125_ENGINE_VERSION && game.state.version !== JOURNAL_126_VERSION) return game;
  // 0.126 retains 0.125 rules until this command. Older engines keep their own calendars.
  if(game.state.version===ENGINE_VERSION)return command(game,{type:'beginJournal'});
  const legacy={...game,state:{...game.state,version:JOURNAL_130_VERSION}};
  return command(command(command(legacy,{type:'beginJournal'}),{type:'continueEveryday'}),{type:'continueExperiences'});
}

export function monthsToNewYear(date: string): number {
  return 13 - Number(date.slice(5, 7));
}
